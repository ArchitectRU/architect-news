(function () {
    'use strict';

    // placeholder 높이는 CSS로 알 수 없어 mirror로 측정
    function measurePlaceholderHeight(textarea, text) {
        var mirror = textarea._phMirror;
        if (!mirror) {
            mirror = document.createElement('div');
            mirror.className = 'form_cm_textarea_mirror';
            mirror.setAttribute('aria-hidden', 'true');
            mirror.style.position = 'absolute';
            mirror.style.top = '-9999px';
            mirror.style.left = '0';
            mirror.style.visibility = 'hidden';
            mirror.style.pointerEvents = 'none';
            document.body.appendChild(mirror);
            textarea._phMirror = mirror;
        }

        var width = textarea.offsetWidth;
        if (!width) return 0;

        var style = getComputedStyle(textarea);
        mirror.style.width = width + 'px';
        mirror.style.font = style.font;
        mirror.style.lineHeight = style.lineHeight;
        mirror.style.wordBreak = style.wordBreak;
        mirror.style.overflowWrap = style.overflowWrap;
        mirror.style.webkitHyphens = style.webkitHyphens;
        mirror.style.padding = style.padding;
        mirror.style.border = style.border;
        mirror.style.boxSizing = style.boxSizing;
        mirror.style.whiteSpace = 'pre-wrap';
        mirror.textContent = text;

        return mirror.scrollHeight;
    }

    function resizeFormCmTextarea(textarea) {
        if (textarea.classList.contains('search_input')) {
            textarea.style.height = '48px';
            return;
        }

        // display:none 등으로 레이아웃이 없으면 폭이 0 → placeholder가 한 글자씩 줄바꿈되어
        // 비정상적으로 큰 높이가 계산된다. 노출되는 시점(아래 widthObserver)에 다시 측정한다.
        if (!textarea.offsetWidth) {
            textarea.style.height = '';
            return;
        }

        var minHeight = parseFloat(getComputedStyle(textarea).minHeight) || 0;
        var placeholder = textarea.getAttribute('placeholder');
        var isEmpty = !textarea.value.trim();

        textarea.style.height = 'auto';
        var height = (isEmpty && placeholder)
            ? measurePlaceholderHeight(textarea, placeholder)
            : textarea.scrollHeight;
        textarea.style.height = Math.max(minHeight, height) + 'px';
        textarea._lastWidth = textarea.offsetWidth;
    }

    // 답글/수정 폼은 display:none으로 렌더된 뒤 노출된다 → 폭이 잡히는 순간 다시 측정
    var widthObserver = typeof ResizeObserver === 'function'
        ? new ResizeObserver(function (entries) {
            entries.forEach(function (entry) {
                var textarea = entry.target;
                var width = textarea.offsetWidth;
                if (width && textarea._lastWidth !== width) {
                    resizeFormCmTextarea(textarea);
                }
            });
        })
        : null;

    function trackFormCmTextarea(textarea) {
        resizeFormCmTextarea(textarea);

        if (widthObserver && !textarea._widthObserved) {
            textarea._widthObserved = true;
            widthObserver.observe(textarea);
        }
    }

    function resizeAll(root) {
        (root || document).querySelectorAll('.js_form_cm_textarea').forEach(trackFormCmTextarea);
    }

    // architect.min.js는 빈 textarea를 min-height로 되돌림 → 이후 다시 맞춤
    var originalCharacterCountTextarea = window.characterCountTextarea;
    window.characterCountTextarea = function () {
        if (typeof originalCharacterCountTextarea === 'function') {
            originalCharacterCountTextarea();
        }
        resizeAll();
    };

    document.addEventListener('DOMContentLoaded', function () {
        resizeAll();

        var resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(resizeAll, 100);
        });

        // 댓글 답글 등 동적 추가 textarea
        new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                mutation.addedNodes.forEach(function (node) {
                    if (node.nodeType !== 1) return;
                    if (node.matches && node.matches('.js_form_cm_textarea')) {
                        trackFormCmTextarea(node);
                    }
                    if (node.querySelectorAll) {
                        node.querySelectorAll('.js_form_cm_textarea').forEach(trackFormCmTextarea);
                    }
                });
            });
        }).observe(document.body, { childList: true, subtree: true });
    });

    document.addEventListener('input', function (e) {
        if (e.target.matches('.js_form_cm_textarea')) {
            resizeFormCmTextarea(e.target);
        }
    });
})();
