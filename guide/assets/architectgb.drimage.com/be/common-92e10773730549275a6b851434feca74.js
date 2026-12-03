/*
 * 공통 스크립트
 */
const CommonScript = function () { };

CommonScript.prototype = {
    /**
     * 초기화
     */
    init: function () {
        this.bindEvents();
    }
    /**
     * 이벤트 바인딩
     */
    , bindEvents: function () {
        // textarea 글자 수 계산 하여 셋팅
        $('.js-content-length').each(function () {
            const contentRootDiv = $(this).parent('div');
            const maxLength = $(contentRootDiv).find('.content-max').text();
            const textLength = $(this).val().length;

            $(this).prop('maxlength', maxLength);
            $(contentRootDiv).find('.content-length').html(textLength);
        });

        // textarea 글자 수 계산하여 변경
        $(document).on('keydown keyup focus', '.js-content-length', function (e) {
            const contentRootDiv = $(this).parent('div');
            const maxLength = $(contentRootDiv).find('.content-max').text();
            const textLength = $(this).val().length;

            if (textLength <= maxLength) {
                $(contentRootDiv).find('.content-length').html(textLength);
            } else {
                $(this).val($(this).val().substring(0, maxLength));
                return false;
            }
        });

        //textarea 개행 제한
        $(document).on('keydown keyup focus', '.js-content-rows', function (e) {
            const maxRows = $(this).attr('rows');
            let lineNum = ($(this).val().match(/\n/g) || []).length + 1;

            if (e.which === 13 && lineNum === Number(maxRows)) {
                return false;
            }
        });

        // 빈 해시 클릭 방지
        $('a[href="#"]').on('click', function (e) {
            e.preventDefault();
        });

        // 검색영역 enter 시 submit
        $('form[name="searchForm"]').on('keydown', function (e) {
            if (e.keyCode === 13) {
                $('#searchBtn').trigger('click');
            }
        });

        // form 내 autocomplate off
        $('form').attr('autocomplete', 'off');

        /**
         * 테이블 목록 그룹 hover
         * EX) class="rowHoverEvent hover_0" data-hoverclass="hover_0"
         *    - rowHoverEvent : hover 이벤트 클래스 이름 (고정)
         *    - data-hoverclass : 해당 값의 클래스를 가진 tr 모두 hover
         *
         */
        $('.rowHoverEvent').hover(
            function () {
                let hoverClass = $(this).data('hoverclass');
                $(`.${hoverClass}`).css('backgroundColor', '#e7f2ff');
            },
            function () {
                let hoverClass = $(this).data('hoverclass');
                $(`.${hoverClass}`).css('backgroundColor', '');
            }
        );
    }
    /**
     * 폼 검색
     */
    , formSearchSubmit: function (name, pg) {
        if (name === undefined || name === null || name === "") {
            name = "searchForm";
        }

        $("form[name='" + name + "'] input[name='pg']").val(pg);
        $("form[name='" + name + "']").submit();
    }
    /**
     * 폼 초기화
     */
    , formReset: function (name) {
        if (name === undefined || name === null || name === "") {
            name = "searchForm";
        }

        $("form[name='" + name + "']")[0].reset();
        $("form[name='" + name + "']").find("select").find("option:first").prop("selected", true);
        $("form[name='" + name + "']").find("input:radio[value='']").prop('checked', true);
    }
    /**
     * 페이지 lang → Summernote lang 코드 매핑
     */
    , resolveSummernoteLang: function (lang) {
        const langMap = {
            'ko': 'ko-KR',
            'en': 'en-US',
            'zh-tw': 'zh-TW',
            'zh-cn': 'zh-CN',
            'id': 'id-ID',
            'th': 'th-TH'
        };
        const key = (lang || document.documentElement.lang || 'en').toLowerCase();
        return langMap[key] || 'en-US';
    }
    /**
     * 에디터 섬머노트
     */
    , setSummernote: function (id, option) {
        const $editor = $('#' + id);
        const pageLang = document.documentElement.lang || 'en';
        const summernoteLang = this.resolveSummernoteLang(pageLang);
        const placeholder = (option && option.placeholder)
            || $editor.attr('placeholder')
            || 'Please enter content.';

        let defaults = {
            lang: summernoteLang
            , placeholder: placeholder
            , tabsize: 2
            , width: 900
            , height: 300
            , minHeight: 100
            , maxHeight: 500
            , focus: false
            , fontSizes: ['8', '9', '10', '11', '12', '14', '16', '18', '24', '36']
            , callbacks: {
                onImageUpload: function (files, editor, welEditable) {
                    for (let i = files.length - 1; i >= 0; i--) {
                        sendFile(files[i], this);
                    }
                }
                , onPaste: function (e) {
                    // 웹페이지에서 복사 후 스타일이 붙지 않도록 추가 처리
                    let bufferText = ((e.originalEvent || e).clipboardData || window.clipboardData).getData('Text');
                    e.preventDefault();
                    document.execCommand('insertText', false, bufferText);
                }
            }
            // 썸머 노트 툴바 디폴트 세팅
            , toolbar: [
                ['style', ['style']],
                ['font', ['bold', 'italic', 'underline', 'strikethrough', 'clear']],
                ['fontsize', ['fontsize']],
                ['color', ['color']],
                ['para', ['ul', 'ol', 'paragraph']],
                ['height', ['height']],
                ['table', ['table']],
                ['insert', ['link', 'picture', 'video']],
                // ['view', ['fullscreen', 'codeview', 'help']]
            ]
            // 이미지 드래그앤드랍 disable
            , disableDragAndDrop: false
        };

        // option 에 callback 함수 존재
        if (option && option.hasOwnProperty('callbacks') && Object.keys(option.callbacks).length > 0) {
            $.extend(defaults.callbacks, option.callbacks);

            // option의 callbacks 삭제
            delete option['callbacks'];
        }

        // option 에 toolbar 함수 존재
        if (option && option.hasOwnProperty('toolbar') && Object.keys(option.toolbar).length > 0) {
            // 기본 toolbar Key 조회
            let toolbarKeys = defaults.toolbar.map((key => key[0]));
            // 기본 toolbar Map 생성
            let toolbarMap = new Map();

            toolbarKeys.forEach((toolbarKey, index) => {
                toolbarMap.set(toolbarKey, defaults.toolbar[index][1]);
            });

            // option toolbar의 Map 생성
            let optionToolbarMap = new Map();
            for (const [optionKey, optionValue] of Object.entries(option.toolbar)) {
                optionToolbarMap.set(optionKey, optionValue);
            }

            // 기본 toolbar Map 과 option toolbar Map Merge
            let mergeMap = new Map([...toolbarMap, ...optionToolbarMap]);
            let mergeArray = [];

            // defaults.toolbar 배열 형식에 맞게 가공
            for (let mergeKey of mergeMap.keys()) {
                let tempArray = [];
                tempArray.push(mergeKey);
                tempArray.push(mergeMap.get(mergeKey));
                mergeArray.push(tempArray);
            }

            // merge된 배열 default로 세팅
            defaults.toolbar = mergeArray;

            // option의 toolbar 옵션 삭제
            delete option['toolbar'];
        }

        let summernoteSetting = $.extend({}, defaults, option);

        $('#' + id).summernote(summernoteSetting);

        // 글 수정 진입 등 기존 본문에 이미지가 있는 경우, 누적 용량 검증 기준값 초기화
        if (typeof initEditorImageSize === 'function') {
            initEditorImageSize('#' + id);
        }

        // 에디터로 이미지 드래그시 브라우저 이미지 탐색 disable
        let dropzoneClass = "note-editable";

        window.addEventListener("dragover", function (e) {
            if (e.target.className == dropzoneClass) {
                e.preventDefault();
                e.dataTransfer.effectAllowed = "none";
                e.dataTransfer.dropEffect = "none";
            }
        });
        window.addEventListener("drop", function (e) {
            if (e.target.className == dropzoneClass) {
                e.preventDefault();
                e.dataTransfer.effectAllowed = "none";
                e.dataTransfer.dropEffect = "none";
            }
        });
    }
    /**
     * 빈값, 체크 등 여부 확인
     */
    , isEmpty: function (option) {
        let defaults = {
            id: "", // html input id
            name: "", // html checkbox or radio input name
            msg: "", // 메세지
            focus: true, // 빈값일 경우 focus 여부
            focusTarget: null // 포커스 타겟 객체
        };

        option = $.extend(defaults, option);

        let obj; // 빈값 검사 객체
        let isEmpty = false; // 빈값 여부

        if (option.id) {
            obj = $("#" + option.id);
            if ($.trim(obj.val()).length === 0) {
                isEmpty = true;
            }
        } else {
            obj = $("[name=" + option.name + "]");
            if (!obj.is(":checked")) {
                isEmpty = true;
            }
        }

        // 값이 없을 경우
        if (isEmpty) {
            if (option.msg !== "") {
                alert(option.msg);
            }

            if (option.focus) {
                if (option.focusTarget !== null) {
                    option.focusTarget[0].focus();
                } else {
                    obj[0].focus();
                }
            }
        }

        return isEmpty;
    }
    /**
     * 0을 빈값으로 여부 확인
     */
    , isZeroEmpty: function (option) {
        let defaults = {
            id: "", // html input id
            name: "", // html checkbox or radio input name
            msg: "", // 메세지
            focus: true, // 빈값일 경우 focus 여부
            focusTarget: null // 포커스 타겟 객체
        };

        option = $.extend(defaults, option);

        let obj; // 빈값 검사 객체
        let isEmpty = false; // 빈값 여부

        if (option.id) {
            obj = $("#" + option.id);
            const val = $.trim(obj.val());
            if (val.length === 0 || val == '0') {
                isEmpty = true;
            }
        } else {
            const val = $("[name=" + option.name + "] option:selected").val();
            obj = $("[name=" + option.name + "]");
            if (!obj.is(":checked") || val == '0') {
                isEmpty = true;
            }
        }

        // 값이 없을 경우
        if (isEmpty) {
            if (option.msg !== "") {
                alert(option.msg);
            }

            if (option.focus) {
                if (option.focusTarget !== null) {
                    option.focusTarget[0].focus();
                } else {
                    obj[0].focus();
                }
            }
        }

        return isEmpty;
    }
    /**
     * SummerNote 빈값, 체크 등 여부 확인
     */
    , isSummerNoteEmpty: function (option) {
        let defaults = {
            id: "", // html input id
            msg: "", // 메세지
            focus: true, // 빈값일 경우 focus 여부
            focusTarget: null // 포커스 타겟 객체
        };

        option = $.extend(defaults, option);

        // 빈값 검사 객체
        let obj = $("#" + option.id);
        // 빈값 여부
        let isEmpty = $(obj).summernote('isEmpty');

        // 값이 없을 경우
        if (isEmpty) {
            if (option.msg !== "") {
                alert(option.msg);
            }

            if (option.focus) {
                if (option.focusTarget !== null) {
                    option.focusTarget[0].focus();
                } else {
                    $(obj).summernote('focus');
                }
            }
        }

        return isEmpty;
    }
    /**
     * 이미지 업로드 여부 확인
     */
    , isImageUploadEmpty: function (option) {
        let defaults = {
            id: "", // html input id
            msg: "", // 메세지
            isAlert: true // alert 표시 여부
        };

        option = $.extend(defaults, option);

        if ($(`#${option.id}_imageUploadForm`).find('.upload_preview').is(':visible') === false) {
            if (option.isAlert) {
                alert(option.msg);
                $("#" + option.id).focus();
            }
            return true;
        } else {
            return false;
        }
    }
    /**
     * 첨부 파일 업로드 여부 확인
     */
    , isAttachUploadEmpty: function (option) {
        let defaults = {
            id: "", // html input id
            msg: "", // 메세지
            isAlert: true
        };

        option = $.extend(defaults, option);

        if ($(`#${option.id}_fileUploadForm`).find('.file_name').text().trim() === '') {
            if (option.isAlert) {
                alert(option.msg);
                $("#" + option.id).focus();
            }
            return true;
        } else {
            return false;
        }
    }
    /**
     * 유효성 체크
     */
    , isValid: function (type, value) {
        let pattern = '';
        switch (type) {
            case 'id': // 영문으로 시작하고 영문,숫자 가능 (5~15자)
                pattern = /^[a-z][a-z0-9]{4,14}$/;
                return pattern.test(value);
            case 'password': // 영문,숫자,특수문자(`~!@#$%^&*()=+_-) 2개 조합 (10~20자)
                pattern = /^(?=(.*[A-Za-z])?(.*\d)?(.*[^A-Za-z\d])?.*){2,}.*.{10,20}$/;
                // pattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[`~!@#$%^&*()=+_-])[A-Za-z\d`~!@#$%^&*()=+_-]{10,20}$/;
                return pattern.test(value);
            case 'email':
                pattern = /^[0-9a-zA-Z]([-_\.]?[0-9a-zA-Z])*@[0-9a-zA-Z]([-_\.]?[0-9a-zA-Z])*\.[a-zA-Z]{2,3}$/;
                return pattern.test(value);
            case 'phone':
                pattern = /^(\d{2,3})-(\d{3,4})-(\d{4})$/;
                return pattern.test(value);
            case 'day':
                pattern = /^\d{4}-(0[1-9]|1[012])-(0[1-9]|[12][0-9]|3[01])$/;
                return pattern.test(value);
            case 'time':
                pattern = /^(0[0-9]|1[0-9]|2[0-3]):(0[0-9]|[1-5][0-9])$/;
                return pattern.test(value);
            case 'youtubeUrl':
                pattern = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)$/;
                return pattern.test(value);
            case 'korEngNum': // 1. 한글, 영어, 숫자만 입력 (레거시)
                pattern = /^[가-힣a-zA-Z0-9\s]+$/;
                return pattern.test(value);
            case 'letterNum': // 모든 언어 문자/숫자만 입력 (특수문자·공백 제외)
                pattern = /^[\p{L}\p{M}\p{N}]+$/u;
                return pattern.test(value);
            case 'noSpace': // 2. 공백 포함 여부 체크 (공백이 있으면 false)
                pattern = /^\S+$/;
                return pattern.test(value);
            case 'length2to16': // 3. 길이 2~16자
                return /^.{2,16}$/.test(value);
            case 'forbiddenWord': // 4. 금칙어 포함 여부 체크 (테스트, 욕)
                // 금칙어가 없으면 통과 (빈 패턴은 모든 값에 매칭되어 항상 실패하므로 방어 처리)
                if (!PAGE_DATA.FORBBIDEN_WORD) return true;
                // 정규표현식 특수 문자를 이스케이프 처리
                let escapedWords = PAGE_DATA.FORBBIDEN_WORD.split('|').map(word =>
                    word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
                ).join('|');
                let forbidden = new RegExp("(" + escapedWords + ")", "gi");
                return !forbidden.test(value);
            default:
                return false;
        }
    }
    , phoneFormat: function (value) {
        const cleanValue = value.replaceAll(/[^0-9]/g, "");
        const length = cleanValue.length;
        let result = value;

        if (length === 8) {
            result = cleanValue.replace(/(\d{4})(\d{4})/, '$1-$2');
        } else if (cleanValue.startsWith("02") && (length === 9 || length === 10)) {
            result = cleanValue.replace(/(\d{2})(\d{3,4})(\d{4})/, '$1-$2-$3');
        } else if (!cleanValue.startsWith("02") && (length === 10 || length === 11)) {
            result = cleanValue.replace(/(\d{3})(\d{3,4})(\d{4})/, '$1-$2-$3');
        }

        return result;
    }
    /**
     * 날짜 유효성 체크
     */
    , isValidDateRange: function (option) {
        let defaults = {
            startId: "", // html input id
            endId: "", // html input id
            msg: "", // 메세지
            focus: true, // 날짜 역전일 경우 focus 여부
            focusTarget: null // 포커스 타겟 객체
        };

        option = $.extend(defaults, option);


        let isReversal = false; // 역전 여부

        if (option.startId && option.endId) {
            // 시작일 검사 객체
            let startObj = $("#" + option.startId);
            // 종료일 검사 객체
            let endObj = $("#" + option.endId);

            // 시작일 & 종료일 모두 존재할 경우 검사
            if (startObj.val() && endObj.val()) {
                const startDate = startObj.val();
                const endDate = endObj.val();

                isReversal = startDate > endDate ? true : false;

                if (isReversal && option.focus) {
                    if (option.msg !== "") {
                        alert(option.msg);
                    }

                    if (option.focusTarget == 'start') {
                        startObj.focus();
                    } else {
                        endObj.focus();
                    }
                }
            }

        }

        return isReversal;
    }
    /**
     * 날짜 유효성 체크
     */
    , isReverseDateRange: function (option) {
        let defaults = {
            startDayId: "", // html 날짜 input id
            startTimeId: "", // html 시간 input id
            endDayId: "", // html 날짜 input id
            endTimeId: "", // html 시간 input id
            msg: "", // 메세지
            focus: true, // 날짜 역전일 경우 focus 여부
            focusTarget: null // 포커스 타겟 객체
        };

        option = $.extend(defaults, option);


        let isReversal = false; // 역전 여부

        if (option.startDayId && option.endDayId) {
            // 시작일 검사 객체
            let startDayObj = $("#" + option.startDayId);
            // 시작시간 검사 객체
            let startTimeObj = $("#" + option.startTimeId);
            // 종료일 검사 객체
            let endDayObj = $("#" + option.endDayId);
            // 종료시간 검사 객체
            let endTimeObj = $("#" + option.endTimeId);

            // 시작일 & 종료일 모두 존재할 경우 검사
            if (startDayObj.val() && endDayObj.val()) {
                const startDate = startDayObj.val() + ' ' + (startTimeObj.val() || '00:00:00');
                const endDate = endDayObj.val() + ' ' + (endTimeObj.val() || '00:00:00');

                isReversal = startDate > endDate ? true : false;

                if (isReversal && option.focus) {
                    if (option.msg !== "") {
                        alert(option.msg);
                    }

                    if (option.focusTarget == 'start') {
                        startDayObj.focus();
                    } else {
                        endDayObj.focus();
                    }
                }
            }

        }

        return isReversal;
    }
    /**
     * 로딩 스피너 활성
     * custom 로딩 이미지 사용할 경우 effect 효과를 img로 변경 및 source 경로 추가
     */
    , loadingShow: function (option) {
        _comm.getLoadingTarget(option).waitMe({
            effect: "ios",
            bg: "rgba(255, 255, 255, 0.7)",
            color: "#000",
            source: "/be/waitMe/waitMe-31.10.17.svg"
        });
    }
    /**
     * 로딩 스피너 비활성
     */
    , loadingHide: function (option) {
        _comm.getLoadingTarget(option).waitMe("hide");
    }
    /**
     * 로딩 스피너 타켓 활성화
     */
    , getLoadingTarget(option) {
        let defaults = {
            id: "", // html id
            className: "" // html class
        };

        option = $.extend(defaults, option);

        let obj = $("body");
        if (option.id) {
            obj = $("#" + option.id);
        } else if (option.className) {
            obj = $("." + option.className);
        }
        return obj;
    }
    /**
     * 왼쪽 글자 채우기
     */
    , lpad(val, padLength, padString) {
        while (val.length < padLength) {
            val = padString + val;
        }
        return val;
    }
    /**
     * 오른쪽 글자 채우기
     */
    , rpad(val, padLength, padString) {
        while (val.length < padLength) {
            val += padString;
        }
        return val;
    }
    /**
     * escape html
     */
    , escapeHtml(val) {
        val = val.replace(/\</g, "&lt;");
        val = val.replace(/\>/g, "&gt;");
        return val;
    }
    /**
     * unescape html
     */
    , unescapeHtml(val) {
        val = val.replace(/\&lt;/g, "<");
        val = val.replace(/\&gt;/g, ">");
        return val;
    }
    /**
     * 서버 시간 (현재 URL기반)
     */
    , serverTime(serverTimeUrl, callback) {
        try {
            _ajax.send(serverTimeUrl, {
                method: 'GET',
                beforeSend: function () {
                }
            }).done(function (res) {
                if (res.code === '000') {
                    callback(new Date(res.data.serverTime));
                } else {
                    callback(new Date());
                }
            });
        } catch (error) {
            console.log(error);
            callback(new Date());
        }
    }
};

/*
 * 공통 AJAX 객체
 */
const AjaxObject = function () { };

AjaxObject.prototype = {
    init: function () {
        this.bindEvents();
    }
    , bindEvents: function () {
        /**
         * Ajax Send Event
         */
        $(document).ajaxSend(function (e, xhr, settings) {
            // 중복 전송 방지를 위해 focus 제거
            $(document.activeElement).blur();

            let csrfHeader = $("meta[name='_csrf_header']").attr("content");
            let csrfToken = $("meta[name='_csrf']").attr("content");

            if (csrfHeader && csrfToken) {
                xhr.setRequestHeader(csrfHeader, csrfToken);
            }
        });

        /**
         * Ajax Error Event
         */
        $(document).ajaxError(function (event, jqxhr, settings, thrownError) {
            let response = {};
            try {
                response = JSON.parse(jqxhr.responseText);
            } catch (e) {
                console.warn('Invalid JSON error response');
            }

            const statusCode = jqxhr.status;
            const errorCode = response.code || response.errorType || null;
            const resultMsg = response.message || ((window.__I18N && window.__I18N.unknownError) || '').replace('{0}', errorCode || '');
            const redirectUrl = response.redirectUrl;

            console.log("======== ajaxError =============");
            console.log("response:", response);
            console.log("statusCode:", statusCode);
            console.log("errorCode:", errorCode);
            console.log("message:", resultMsg);

            switch (statusCode) {
                case 401:
                    $('#required_login').addClass('is_show');
                    break;
                case 413:
                    _notice.alert((window.__I18N && window.__I18N.attachImageTooLarge) || '');
                    break;
                default:
                    if (errorCode === 'userPostBlocked') {
                        $('#userPostBlocked .description').html(resultMsg);
                        $('#userPostBlocked').addClass('is_show');
                    } else if (errorCode === 'userCommentsBlocked') {
                        $('#userCommentsBlocked .description').html(resultMsg);
                        $('#userCommentsBlocked').addClass('is_show');
                    } else if (errorCode === 'nicknameRequired') {
                        $('#nicknameRequired').addClass('is_show');
                    } else if (errorCode === 'nicknameValid' && typeof showNicknameError === 'function') {
                        showNicknameError(resultMsg);
                    } else if (errorCode === 'toastInvalid') {
                        if (resultMsg) {
                            _toast.danger(resultMsg);
                        }
                    } else {
                        if (resultMsg) {
                            _notice.alert(resultMsg);
                        }
                    }

                    if (redirectUrl) {
                        location.href = redirectUrl;
                    }
                    break;
            }
        });
    }
    , send: function (url, settings) {
        let defaultSettings = {
            method: "POST",
            data: {},
            cache: false,
            beforeSend: function () {
                _comm.loadingShow();
            }
        };

        return $.ajax(url, $.extend(defaultSettings, settings)).always(function () {
            _comm.loadingHide();
        });
    }
    , sendForm: function (url, settings) {
        let defaultSettings = {
            method: "POST",
            data: {},
            cache: false,
            contentType: false,
            processData: false,
            beforeSend: function () {
                _comm.loadingShow();
            }
        };

        return $.ajax(url, $.extend(defaultSettings, settings)).always(function () {
            _comm.loadingHide();
        });
    }
    , sendFile: function (url, settings) {
        let defaultSettings = {
            method: "POST",
            data: {},
            cache: false,
            enctype: "multipart/form-data",
            contentType: false,
            processData: false,
            beforeSend: function () {
                _comm.loadingShow();
            }
        };

        return $.ajax(url, $.extend(defaultSettings, settings)).always(function () {
            _comm.loadingHide();
        });
    }
    , load: function (id, url, param, callback) {
        _comm.loadingShow();

        if ($.isFunction(param)) {
            callback = param;
            param = undefined;
        }

        $('#' + id).load(url, param, function () {
            if ($.isFunction(callback)) {
                callback();
            }
            _comm.loadingHide();
        });
    }
    , loadForm: function (id, url, param, callback) {
        _comm.loadingShow();

        if ($.isFunction(param)) {
            callback = param;
            param = undefined;
        }

        $.ajax({
            url: url,
            data: param,
            type: 'GET',
            dataType: 'html',
            success: function (response) {
                $('#' + id).html(response);
                if ($.isFunction(callback)) {
                    callback();
                }
            },
            complete: function () {
                _comm.loadingHide();
            }
        });
    }
};

/*
 * 이미지 첨부 파일 객체
 */
const ImageAttachObject = function () { };

ImageAttachObject.prototype = {
    init: function () {
        this.bindEvents();
    }
    , bindEvents: function () {
        /**
         * 이미지 찾아보기 변경 이벤트
         */
        $(document).on('change', '.imageUploadRoot input[type=file]', function () {
            const imageUploadRoot = $(this).closest(".imageUploadRoot");
            const imageFile = $(this)[0].files[0];
            const accept = $(imageUploadRoot).find("input[type=file]").attr("accept");
            const size = $(imageUploadRoot).find("input[type=file]").data("size") * 1024 * 1024;

            if (!imageFile) {
                _imageAttach.imageUploadFormInit(imageUploadRoot);
                return;
            }

            if (!accept) {
                alert("accept attr error.")
                return false;
            }

            if (imageFile.name) {
                const acceptExtentions = accept.split(",").map(item => item.substring(1).trim().toLowerCase());
                const fileExtention = imageFile.name.substring(imageFile.name.lastIndexOf('.') + 1, imageFile.name.length).toLowerCase();

                if ($.inArray(fileExtention, acceptExtentions) == -1) {
                    alert((window.__I18N && window.__I18N.uploadExtInvalid) || '업로드 가능한 확장자가 아닙니다.');
                    _imageAttach.imageUploadFormInit(imageUploadRoot);
                    return;
                }

                if (imageFile.size > size) {
                    alert((window.__I18N && window.__I18N.uploadSizeExceeded) || '업로드 가능한 용량이 초과되었습니다.');
                    _imageAttach.imageUploadFormInit(imageUploadRoot);
                    return;
                }

                let reader = new FileReader();
                reader.readAsDataURL(imageFile);
                reader.onload = function (e) {
                    $(imageUploadRoot).find('img').attr('src', e.target.result);
                    $(imageUploadRoot).find('.upload_preview').show();
                }

                $(imageUploadRoot).find('.file_name').html(imageFile.name).show();
                $(imageUploadRoot).find('button').show();
            }
        });

        /**
         * 이미지 삭제 버튼 클릭 이벤트
         */
        $(document).on('click', '.imageUploadRoot button', function () {
            const imageUploadRoot = $(this).closest(".imageUploadRoot");

            if (confirm((window.__I18N && window.__I18N.confirmDelete) || '')) {
                _imageAttach.imageUploadFormInit(imageUploadRoot);
            }
        });
    }
    /**
     * 이미지 업로드 폼 초기화
     */
    , imageUploadFormInit: function (imageUploadRoot) {
        $(imageUploadRoot).find('img').attr('src', '');
        $(imageUploadRoot).find('.upload_preview').hide();
        $(imageUploadRoot).find('.file_name').html('').hide();
        $(imageUploadRoot).find('input[type=file]').val('');
        $(imageUploadRoot).closest('div.image_upload_wrap').parent().find("input[type=hidden]").val("");
        $(imageUploadRoot).find('button').hide();
    }
};

/*
 * 일반 첨부 파일 객체
 */
const FileAttachObject = function () { };

FileAttachObject.prototype = {
    init: function () {
        this.bindEvents();
    }
    , bindEvents: function () {
        /**
         * 첨부파일 찾아보기 변경 이벤트
         */
        $(document).on('change', '.fileUploadRoot input[type=file]', function () {
            const fileUploadRoot = $(this).closest(".fileUploadRoot");
            const attachFile = $(this)[0].files[0];
            const accept = $(fileUploadRoot).find("input[type=file]").attr("accept");
            const size = $(fileUploadRoot).find("input[type=file]").data("size") * 1024 * 1024;

            if (!attachFile) {
                _fileAttach.fileUploadFormInit(fileUploadRoot);
                return;
            }

            if (!accept) {
                alert("accept attr error.")
                return false;
            }

            if (attachFile.name) {
                const acceptExtentions = accept.split(",").map(item => item.substring(1).trim().toLowerCase());
                const fileExtention = attachFile.name.substring(attachFile.name.lastIndexOf('.') + 1, attachFile.name.length).toLowerCase();

                if ($.inArray(fileExtention, acceptExtentions) == -1) {
                    alert((window.__I18N && window.__I18N.uploadExtInvalid) || '업로드 가능한 확장자가 아닙니다.');
                    _fileAttach.fileUploadFormInit(fileUploadRoot);
                    return;
                }

                if (attachFile.size > size) {
                    alert((window.__I18N && window.__I18N.uploadSizeExceeded) || '업로드 가능한 용량이 초과되었습니다.');
                    _fileAttach.fileUploadFormInit(fileUploadRoot);
                    return;
                }

                $(fileUploadRoot).find('.file_name').html(attachFile.name).show();
                $(fileUploadRoot).find('button.deleteBtn').show();
                $(fileUploadRoot).find('button.downloadBtn').hide();
            }
        });

        /**
         * 이미지 삭제 버튼 클릭 이벤트
         */
        $(document).on('click', '.fileUploadRoot button.deleteBtn', function () {
            const fileUploadRoot = $(this).closest(".fileUploadRoot");

            if (confirm((window.__I18N && window.__I18N.confirmDelete) || '')) {
                _fileAttach.fileUploadFormInit(fileUploadRoot);
            }
        });
    }
    /**
     * 첨부파일 업로드 폼 초기화
     */
    , fileUploadFormInit: function (fileUploadRoot) {
        $(fileUploadRoot).find('.file_name').html('').hide();
        $(fileUploadRoot).find('input[type=file]').val('');
        $(fileUploadRoot).closest('div.file_upload_wrap').parent().find("input[type=hidden]").val("");
        $(fileUploadRoot).find('button').hide();
        $(fileUploadRoot).find('.upload_preview').hide();
    }
    /**
     * 첨부파일 다운로드
     */
    , fileDownload: function (obj) {
        $('#downloadForm #key').val($(obj).data('key'));
        $('#downloadForm #originName').val($(obj).data('name'));
        $('#downloadForm').submit();
    }
};


/*
 * Toast 객체
 */
const ToastScript = function () { };

ToastScript.prototype = {
    init: function () {
        this.bindEvents();
    }
    , bindEvents: function () {
        // 객체 초기화
        $('#commonToast').empty();
    }
    , copyUrl: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('dark');
        $template.find('.ico').addClass('ico_information_white');
        $template.find('.text').text(message);

        this.showToast($template);
    }
    , postUpdated: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('success');
        $template.find('.ico').addClass('ico_check_circle');
        $template.find('.text').text(message);
        $('#commonToast').html($template);

        this.showToast($template);
    }
    , postDeleted: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('success');
        $template.find('.ico').addClass('ico_check_circle');
        $template.find('.text').text(message);

        this.showToast($template);
    }
    , info: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('dark');
        $template.find('.ico').addClass('ico_information_white');
        $template.find('.text').text(message);

        this.showToast($template);
    }
    , success: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('success');
        $template.find('.ico').addClass('ico_check_circle');
        $template.find('.text').text(message);

        this.showToast($template);
    }
    , danger: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('danger');
        $template.find('.ico').addClass('ico_closecircle');
        $template.find('.text').text(message);

        this.showToast($template);
    }
    , mypageSuccess: function (message) {
        // 템플릿 생성
        const $template = $('#toast-template').clone();
        $template.find('.toast').addClass('success').addClass('type_mypage');
        $template.find('.ico').addClass('ico_check_circle');
        $template.find('.text').text(message);

        this.showToast($template);
    }
    , showToast: function ($template) {
        // 초기화
        this.init();

        const parentElemnet = document.getElementById('commonToast');
        parentElemnet.innerHTML = $template[0].innerHTML;
        const toast = parentElemnet.querySelector('.toast');

        // 노출 처리
        toast.classList.add('is_show');
        // 노출 제거 처리
        setTimeout(() => {
            toast.classList.remove("is_show");
        }, 3000);
    }
}


/*
 * Notice 객체
 */
const NoticeScript = function () { };

NoticeScript.prototype = {
    init: function () {
        this.bindEvents();
    }
    , bindEvents: function () {
        const notice = document.getElementById('commonNotice');
        // 텍스트 초기화
        notice.querySelector('.popup_description').innerHTML = '';
        // 기존 이벤트 제거 방지를 위해 초기화 시 notice 확인 버튼의 click 이벤트 모두 제거
        const newNoticeBtn = notice.querySelector('.btn_notice').cloneNode(true);
        notice.querySelector('.btn_notice').replaceWith(newNoticeBtn);
    }
    , alert: function (message, onNotice) {
        this.init();

        // 텍스트 처리
        const notice = document.getElementById('commonNotice');
        notice.querySelector('.popup_description').innerHTML = message;
        // 노출 처리
        notice.classList.add('is_show');

        // 버튼 클릭 시 전달받은 콜백 함수 실행
        const noticeBtn = notice.querySelector('.btn_notice');
        noticeBtn.addEventListener('click', () => {
            if (typeof onNotice === 'function') {
                onNotice(); // 전달 받은 콜백 실행
            }
            // 팝업 닫기
            notice.classList.remove('is_show');
        });

    }
}



/*
 * Confirm 객체
 */
const ConfirmScript = function () { };

ConfirmScript.prototype = {
    init: function () {
        this.bindEvents();
    }
    , bindEvents: function () {
        const confirm = document.getElementById('commonConfirm');
        // 텍스트 초기화
        confirm.querySelector('.popup_description').innerHTML = '';
        confirm.querySelector('.btn_confirm_text').textContent = '';
        confirm.querySelector('.btn_outline .btn_text').textContent = confirm.dataset.cancelText || 'Cancel';

        // 기존 이벤트 제거 방지를 위해 초기화 시 confirm 버튼의 click 이벤트 모두 제거
        const newConfirmBtn = confirm.querySelector('.btn_confirm').cloneNode(true);
        confirm.querySelector('.btn_confirm').replaceWith(newConfirmBtn);

        const newCancelBtn = confirm.querySelector('.btn_outline').cloneNode(true);
        confirm.querySelector('.btn_outline').replaceWith(newCancelBtn);
    }
    , alert: function (message, btnText, onConfirm) {
        this.init();
        const confirm = document.getElementById('commonConfirm');
        // 텍스트 처리
        confirm.querySelector('.popup_description').innerHTML = message;
        // 버튼 텍스트
        confirm.querySelector('.btn_confirm_text').textContent = btnText;

        // 버튼 클릭 시 전달받은 콜백 함수 실행
        const confirmBtn = confirm.querySelector('.btn_confirm');
        confirmBtn.addEventListener('click', () => {
            if (typeof onConfirm === 'function') {
                onConfirm(); // 전달 받은 콜백 실행
            }
            // 팝업 닫기
            confirm.classList.remove('is_show');
        });

        // 노출 처리
        confirm.classList.add('is_show');
    }
    , alertAll: function (message, btnText, onConfirm, onCancel, cancelBtnText) {
        this.init();
        const confirm = document.getElementById('commonConfirm');
        // 텍스트 처리
        confirm.querySelector('.popup_description').innerHTML = message;
        // 버튼 텍스트
        confirm.querySelector('.btn_confirm_text').textContent = btnText;
        if (cancelBtnText) {
            confirm.querySelector('.btn_outline .btn_text').textContent = cancelBtnText;
        }

        // 버튼 클릭 시 전달받은 콜백 함수 실행
        const confirmBtn = confirm.querySelector('.btn_confirm');
        const cancelBtn = confirm.querySelector('.btn.btn_outline');
        confirmBtn.addEventListener('click', () => {
            if (typeof onConfirm === 'function') {
                onConfirm(); // 전달 받은 콜백 실행
            }
            // 팝업 닫기
            confirm.classList.remove('is_show');
        });

        // 취소 버튼 클릭 시 콜백 실행 (있을 경우만)
        if (typeof onCancel === 'function' && cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                onCancel();
                confirm.classList.remove('is_show');
            });
        }

        // 노출 처리
        confirm.classList.add('is_show');
    }
}


//init
const _comm = new CommonScript();
const _ajax = new AjaxObject();
const _imageAttach = new ImageAttachObject();
const _fileAttach = new FileAttachObject();
const _toast = new ToastScript();
const _notice = new NoticeScript();
const _confirm = new ConfirmScript();

$(function () {
    _comm.init();
    _ajax.init();
    _imageAttach.init();
    _fileAttach.init();
    _toast.init();
    _notice.init();
    _confirm.init();
});