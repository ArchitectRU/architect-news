const MAX_SIZE_MB = 100;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// 에디터에 삽입된 이미지 URL 별 용량 (byte)
const editorImageSizeMap = new Map();
// 업로드 진행 중(아직 에디터에 삽입되지 않은) 파일 용량 합계 (byte)
let pendingUploadSize = 0;

/**
 * 이미지 URL 을 용량 Map 의 KEY 로 정규화
 * (쿼리스트링 / 인코딩 차이로 동일 이미지가 다른 KEY 로 잡히는 것을 방지)
 */
function normalizeImageSrc(src) {
	if (!src) {
		return '';
	}

	const url = String(src).split('?')[0].split('#')[0];

	try {
		return decodeURI(url);
	} catch (e) {
		return url;
	}
}

/**
 * 에디터 본문(HTML)에서 이미지 src 목록 추출 (중복 제거)
 */
function getEditorImageSrcList(el) {
	let html = '';

	try {
		html = $(el).summernote('code') || '';
	} catch (e) {
		html = $(el).val() || '';
	}

	const srcList = [];
	const seen = new Set();
	const regex = /<img[^>]+src\s*=\s*["']([^"']+)["']/gi;
	let matched;

	while ((matched = regex.exec(html)) !== null) {
		const src = normalizeImageSrc(matched[1]);

		if (!src || seen.has(src)) {
			continue;
		}

		seen.add(src);
		srcList.push(src);
	}

	return srcList;
}

/**
 * 에디터에 현재 삽입되어 있는 이미지들의 총 용량 (byte)
 * - 업로드 시 기록해 둔 용량 Map 기준
 * - Base64(data:) 이미지는 문자열 길이로 용량 추정
 */
function getEditorImageSize(el) {
	let totalSize = 0;

	getEditorImageSrcList(el).forEach(function (src) {
		if (editorImageSizeMap.has(src)) {
			totalSize += editorImageSizeMap.get(src);
			return;
		}

		// Base64 이미지는 인코딩 문자열 길이로 실제 용량 추정 (3/4)
		if (src.indexOf('data:') === 0) {
			const base64 = src.substring(src.indexOf(',') + 1);
			totalSize += Math.floor(base64.length * 3 / 4);
		}
	});

	return totalSize;
}

/**
 * 이미 삽입되어 있는 이미지(글 수정 진입 시 기존 본문 이미지)의 용량을 서버에서 조회하여 Map 에 반영
 *
 * @param el 에디터 element (또는 selector)
 */
function initEditorImageSize(el) {
	const targetList = getEditorImageSrcList(el).filter(function (src) {
		return src.indexOf('data:') !== 0 && !editorImageSizeMap.has(src);
	});

	if (targetList.length === 0) {
		return;
	}

	// 공통 ajaxSend / ajaxError 핸들러를 타지 않는 요청이므로 CSRF 헤더를 직접 세팅
	const headers = {};
	const csrfHeader = $("meta[name='_csrf_header']").attr('content');
	const csrfToken = $("meta[name='_csrf']").attr('content');

	if (csrfHeader && csrfToken) {
		headers[csrfHeader] = csrfToken;
	}

	$.ajax({
		url: '/common/upload/summernote/size',
		type: 'POST',
		traditional: true,
		data: { fileUrls: targetList },
		headers: headers,
		// 조회 실패해도 공통 에러 알럿을 띄우지 않음 (업로드 시점에 재검증)
		global: false
	}).done(function (result) {
		const fileSizeMap = (result && result.fileSizeMap) || {};

		Object.keys(fileSizeMap).forEach(function (fileUrl) {
			editorImageSizeMap.set(normalizeImageSrc(fileUrl), Number(fileSizeMap[fileUrl]) || 0);
		});
	});
}

// 파일 전송
function sendFile(file, el) {

	// 개별 파일 10MB 이상 제한
	const fileSize = file.size; // 업로드 시점의 파일 크기 (byte)
	if (fileSize >= MAX_FILE_SIZE_BYTES) {
		_notice.alert((window.__I18N && window.__I18N.attachImageTooLarge) || '');
		return;
	}

	// 이미 삽입된 이미지 + 업로드 진행 중인 이미지 + 현재 파일 용량 합산 검증
	if (getEditorImageSize(el) + pendingUploadSize + fileSize > MAX_SIZE_BYTES) {
		_notice.alert((window.__I18N && window.__I18N.postTooLarge100) || '');
		return;
	}

	// 여러 파일 동시 업로드 시 각 요청이 서로의 용량을 못 보고 통과하는 것을 방지 (선점)
	pendingUploadSize += fileSize;

	var formData = new FormData();
	formData.append('file', file);

	$.ajax({
		data: formData,
		type: "POST",
		url: '/common/upload/summernote',
		cache: false,
		contentType: false,
		enctype: 'multipart/form-data',
		processData: false,
		success: function(result) {
			// 업로드 성공
			if(result.attachment.isUploaded) {
				const uploadedSize = Number(result.attachment.fileSize) || fileSize; // 서버에서 반환해주는 파일 크기 (byte)
				const imageSrc = normalizeImageSrc(result.attachment.fileUrl);

				// 서버 실제 용량 기준 재검증 (선점해 둔 현재 파일 용량은 제외하고 합산)
				if (getEditorImageSize(el) + (pendingUploadSize - fileSize) + uploadedSize > MAX_SIZE_BYTES) {
					_notice.alert((window.__I18N && window.__I18N.postTooLarge100) || '');
					return;
				}

				editorImageSizeMap.set(imageSrc, uploadedSize);

				// 이미지 엘리먼트 삽입
				$(el).summernote('insertImage', result.attachment.fileUrl, function ($image) {
					// 출력시 px 사용으로 영역 벗어남을 방지
					$image.css('width', '100%');
				});
			} else {
				// 업로드 실패 사유
				_notice.alert(result.attachment.resultMsg);
			}
		},
		complete: function() {
			// 선점한 용량 해제 (삽입된 이미지는 editorImageSizeMap 으로 집계)
			pendingUploadSize -= fileSize;

			if (pendingUploadSize < 0) {
				pendingUploadSize = 0;
			}
		}
	});
}
