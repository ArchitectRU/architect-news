
(function () {
  var PER = 10, index = null, state = { q: '', k: '', page: 1, list: [] };
  function $(s, r) { return (r || document).querySelector(s); }
  function load() {
    if (!index) index = fetch('search-index.json').then(function (r) { return r.json(); });
    return index;
  }
  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  function viewEl() {
    var v = $('.search_view');
    if (v) return v;
    v = document.createElement('div');
    v.className = 'wrap_content_search search_view';
    $('.wrap_content').appendChild(v);
    return v;
  }
  function setMode(on) {
    var aside = $('.aside'), main = $('.main_content'), v = viewEl();
    if (aside) aside.style.display = on ? 'none' : '';
    if (main) main.style.display = on ? 'none' : '';
    v.style.display = on ? '' : 'none';
  }
  function run(q, k, page) {
    q = (q || '').trim(); k = k || ''; page = page || 1;
    state.q = q; state.k = k;
    if (!q) { setMode(false); return; }
    load().then(function (data) {
      var needle = q.toLowerCase();
      var hits = data.filter(function (it) {
        var inTitle = (it.c + ' ' + it.t).toLowerCase().indexOf(needle) >= 0;
        var inText = it.x.indexOf(needle) >= 0;
        if (k === 'title') return inTitle;
        if (k === 'contents') return inText;
        return inTitle || inText;
      });
      state.list = hits; state.page = page;
      render();
    });
  }
  function render() {
    var v = viewEl(), total = state.list.length, pages = Math.max(1, Math.ceil(total / PER));
    if (state.page > pages) state.page = pages;
    var slice = state.list.slice((state.page - 1) * PER, state.page * PER);
    var h = '<div class="search_result_header"><span>' + 'Всего постов: ' + total + '</span></div>';
    if (slice.length) {
      h += '<ul class="guide_list">';
      slice.forEach(function (it) {
        h += '<li class="guide_item"><a href="' + it.f + '" class="link"><div class="guide_title">' +
             '<ul class="list_type"><li class="item_type">' + escapeHtml(it.c) + '</li></ul>' +
             '<div class="guide_title_inner"><span class="text">' + escapeHtml(it.t) + '</span></div>' +
             '</div></a></li>';
      });
      h += '</ul>';
      if (pages > 1) {
        h += '<nav class="pagination_container pagination_small only_pc"><div class="pagination">' +
             '<button type="button" class="pagination_button pagination_prev' + (state.page === 1 ? ' disabled' : '') + '">' +
             '<i class="ico ico_chevron_left"></i></button><div class="pagination_numbers">';
        for (var i = 1; i <= pages; i++) {
          h += '<button type="button" class="pagination_number' + (i === state.page ? ' active' : '') + '" data-page="' + i + '">' + i + '</button>';
        }
        h += '</div><button type="button" class="pagination_button pagination_next' + (state.page === pages ? ' disabled' : '') + '">' +
             '<i class="ico ico_chevron_right"></i></button></div></nav>';
      }
    }
    v.innerHTML = h;
    v.querySelectorAll('[data-page]').forEach(function (b) {
      b.addEventListener('click', function () { state.page = +b.dataset.page; render(); });
    });
    var prev = $('.pagination_prev', v), next = $('.pagination_next', v);
    if (prev) prev.addEventListener('click', function () { if (state.page > 1) { state.page--; render(); } });
    if (next) next.addEventListener('click', function () { if (state.page < pages) { state.page++; render(); } });
    setMode(true);
  }
  function fromUrl() {
    var p = new URLSearchParams(location.search);
    var q = p.get('searchVal') || '', k = p.get('searchKey') || '';
    var inp = $('#searchVal'), key = $('#searchKey');
    if (inp) inp.value = q;
    if (key) key.value = k;
    run(q, k, +(p.get('pg') || 1));
  }
  function doSearch() {
    var q = ($('#searchVal') || {}).value || '';
    var k = ($('#searchKey') || {}).value || '';
    var url = '?searchVal=' + encodeURIComponent(q) + '&searchKey=' + encodeURIComponent(k);
    history.replaceState(null, '', url);
    run(q, k, 1);
  }
  function isSearchTarget(el) {
    if (!el) return false;
    var form = el.closest ? el.closest('#searchForm') : null;
    return !!form;
  }
  // Перехватываем раньше обработчиков сайта: submit, Enter и клик по кнопке.
  document.addEventListener('submit', function (e) {
    if (!isSearchTarget(e.target)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    doSearch();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !isSearchTarget(e.target)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    doSearch();
  }, true);
  document.addEventListener('click', function (e) {
    var f = e.target.closest ? e.target.closest('#searchForm') : null;
    if (!f) return;
    var isSubmit = e.target.closest('#searchBtn');
    if (!isSubmit) return;
    e.preventDefault(); e.stopImmediatePropagation();
    doSearch();
  }, true);
  document.addEventListener('DOMContentLoaded', function () {
    var form = $('#searchForm');
    if (!form) return;
    form.setAttribute('action', location.pathname);  // нативный submit не уводит с сайта
    form.addEventListener('reset', function () {
      setTimeout(function () { history.replaceState(null, '', location.pathname); setMode(false); }, 0);
    });
    if (new URLSearchParams(location.search).get('searchVal')) fromUrl();
  });
})();
