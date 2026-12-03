
/**
 * 동적 화면 추가 및 삭제 기능
 *
 * @param info 동적 화면 구성을 위한 정보
 *
 */
class DynamicForm {
	/**
	 * 생성자
	 */
	constructor(info) {
		this.info = {
			templateParentId : '', // template을 append 할 부모 ID
			templateId : '', // template ID
			fieldName : '', // id,name에 사용될 이름
			className : {
				number : '', // 순번
				addBtn : '', // 추가 버튼
				delBtn : '' // 삭제 버튼
			},
			msg : {
				delete : (window.__I18N && window.__I18N.confirmDelete) || '' // 삭제 얼럿 기본 메시지
			},
			limitCnt : 0 // 최대 생성 개수 제한
		}
		this.info = $.extend(this.info, info); // this.info와 파라미터 info 머지
		this.bindEvents();
	}
	/**
	 * 이벤트 바인딩
	 */
	bindEvents() {
		const _self = this;

		// 추가 버튼 ShowHide 처리
		this.lastAddBtnShowHide(_self);

		// 추가 버튼 클릭
		$(document).on('click', `.${this.info.className.addBtn}`, function(e) {
			e.preventDefault();
			_self.addForm();
		});

		// 삭제 버튼 클릭
		$(document).on('click', `.${this.info.className.delBtn}`, function(e) {
			e.preventDefault();

			let msgDelete = _self.info.msg.delete || (window.__I18N && window.__I18N.confirmDelete) || '';
			let btnIndex = $('.' + _self.info.className.delBtn).index($(this)) + 2;
			if (msgDelete.indexOf("{0}") > -1) {
				msgDelete = msgDelete.replace("{0}", btnIndex);
			}

			if (confirm(msgDelete)) {
				_self.delForm(this);
			}
		});
	}
	/**
	 * 폼 추가
	 */
	addForm() {
		// Html 템플릿 추가
		$(`#${this.info.templateParentId}`).append($(`#${this.info.templateId}`).html());

		// Html 템플릿 재 정의
		this.formReDefine();
	}
	/**
	 * 폼 삭제
	 */
	delForm(delBtnObject) {
		// 폼 삭제
		$(delBtnObject).closest('div.inner_block').remove();

		// Html 템플릿 재 정의
		this.formReDefine();
	}
	/**
	 * 폼 재 정의
	 */
	formReDefine() {
		const _self = this;

		// /(?<=fieldName\[?)\d+/g : fieldName 이후 숫자만 추출
		const regExp = new RegExp(`(?<=${_self.info.fieldName}\\[?)\\d+`, 'g');

		// 템플릿 부모 객체로 부터 첫번 째 자식 요소 조회하여 replace
		$(`#${_self.info.templateParentId}`).children().each(function(index) {
			// 번호
			$(this).find(`.${_self.info.className.number}`).html(index+1);

			// name 필드명 변경
			$(this).find(`[name^=${_self.info.fieldName}]`).each(function() {
				$(this).attr('name', $(this).attr('name').replace(regExp, index));
			});

			// id 필드명 변경
			$(this).find(`[id^=${_self.info.fieldName}]`).each(function() {
				$(this).attr('id', $(this).attr('id').replace(regExp, index));
			});
		});

		// 추가 버튼 ShowHide 처리
		this.lastAddBtnShowHide(_self);
	}
	/**
	 * 마지막 템플릿 추가 버튼 ShowHide 처리
 	 */
	lastAddBtnShowHide(_self){
		// 추가 버튼 전체 숨김 처리
		$(`.${_self.info.className.addBtn}`).hide();
		// 마지막 템플릿 추가 버튼 노출 조건
		if (_self.info.limitCnt !== 0 && $(`.${_self.info.className.number}`).size() >= _self.info.limitCnt) {
			$(`#${_self.info.templateParentId}`).children(':last').find(`.${_self.info.className.addBtn}`).hide();
		} else {
			$(`#${_self.info.templateParentId}`).children(':last').find(`.${_self.info.className.addBtn}`).show();
		}
	}
}