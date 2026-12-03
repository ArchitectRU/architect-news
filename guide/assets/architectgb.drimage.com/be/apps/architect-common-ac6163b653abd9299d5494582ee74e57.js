$(window).on('load', () => {

    // 로그아웃 처리
    $('#btn-logout').on('click', function (){
        location.href = $(this).data('url');
    });

    // 팝업 닫기
    $('.btn_close_popup').on('click', function () {
        $(this).closest('.popup').removeClass('is_show');
    });

    // 로그인 하기
    $('.btn_no_login, .btn_no_nickname').on('click', function (){
        location.href = $(this).data('url');
    });

    // 게시글 조회 이력 처리
    $('.post_item .post_title').on('click', function (){
        $(this).closest('.post_item').addClass('is_read');
    });

})


