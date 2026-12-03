!function () {
    "use strict";

    function e() {
        document.body.classList.remove("scroll_lock")
    }

    function t() {
        const e = document.querySelectorAll(".popup");
        if (!e.length) return;
        let t = null, n = null;
        const s = document.body;

        function o(e) {
            if (!e) return;
            const o = document.querySelector(e);
            o && (n = document.activeElement, o.classList.add("is_show"), o.setAttribute("aria-hidden", "false"), "#cookiesPopup" !== e && "#cookiesExpandedPopup" !== e && s.classList.add("scroll_lock"), t = o)
        }

        function r(e) {
            if (e && ("string" == typeof e && (e = document.querySelector(e)), e.classList.remove("is_show"), e.setAttribute("aria-hidden", "true"), document.body.classList.remove("scroll_lock"), n && (n.focus({preventScroll: true}), n = null), t === e && (t = null), "true" == e.getAttribute("data-iframe"))) {
                const t = document.querySelector(`#${e.id} .detail_media`);
                t && (t.src = "")
            }
        }

        window.closePopup = r, document.body.addEventListener("click", (function (e) {
            const t = e.target, n = t.closest("[data-popup-target]");
            if (n) {
                e.preventDefault();
                o(n.getAttribute("data-popup-target"))
            } else if (t.matches(".btn_close_popup") || t.closest(".btn_close_popup") || t.matches(".popup .btn") || t.closest(".popup .btn")) {
                const e = t.closest(".popup"), n = document.querySelector(".toast.type_wallpaper"),
                    s = t.closest(".popup.type_talk"), o = t.closest("#user_charge");
                if (s) {
                    const i = t.closest(".popup .btn");
                    if (i && ("modifyConfirmBtn" === i.id || "deleteConfirmBtn" === i.id || i.hasAttribute("data-keep-popup-open"))) return
                }
                if (o) {
                    const e = t.matches(".btn_text") ? t : t.querySelector(".btn_text");
                    if (e && e.textContent === ((window.__I18N && window.__I18N.report) || "")) return
                }
                e && r(e), n && n.classList.remove("is_show")
            }
        })), e.forEach((e => {
            e.addEventListener("click", (function (e) {
                e.target === this && null == e.target.closest(".popup_common") && r(this)
            }))
        })), document.addEventListener("keydown", (function (e) {
            if ("Escape" === e.key && t && r(t), "Tab" === e.key && t) {
                const n = t.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
                if (0 === n.length) return;
                const s = n[0], o = n[n.length - 1];
                e.shiftKey && document.activeElement === s ? (e.preventDefault(), o.focus()) : e.shiftKey || document.activeElement !== o || (e.preventDefault(), s.focus())
            }
        })), window.ArchitectPopup = {
            open: o, close: function (e) {
                const t = document.querySelector(e);
                t && r(t)
            }
        }
    }

    function n() {
        const e = navigator.userAgent.toLowerCase(), t = navigator.vendor?.toLowerCase() || "",
            n = "ontouchstart" in window || navigator.maxTouchPoints > 0, s = /ipad|iphone|ipod/.test(e),
            o = /macintosh|mac os x/.test(e), r = /android/i.test(e),
            a = /sm-t|sm-x|galaxy tab/.test(e) || t.includes("samsung");
        return n ? s || o ? (document.documentElement.classList.add("ios"), document.documentElement.classList.remove("android")) : (r || a || n && /linux/.test(e)) && (document.documentElement.classList.add("android"), document.documentElement.classList.remove("ios")) : document.documentElement.classList.remove("ios", "android"), n
    }

    function s() {
        let e = null;

        function t(e, t, n, s) {
            var o = e.querySelector('.form_cm_upload_img[style*="display: none"]');
            if (o) {
                o.style.display = "", o.dataset.originalSize = n, o.dataset.compressedSize = s;
                var r = o.querySelector("img");
                r && (r.src = t);
                var a = o.querySelector(".js_btn_remove_img");
                a && (a.onclick = () => {
                    o.style.display = "none"
                })
            } else {
                var i = document.createElement("div");
                i.className = "form_cm_upload_img", i.dataset.originalSize = n, i.dataset.compressedSize = s, i.innerHTML = `\n            <button type="button" class="form_cm_btn_remove js_btn_remove_img"><i class="ico ico_close_popup"></i></button>\n            <img src="${t}" alt="">\n        `;
                var c = e.querySelector(".js_form_cm_textarea");
                c ? e.insertBefore(i, c) : e.appendChild(i), i.querySelector(".js_btn_remove_img").onclick = () => i.remove()
            }
        }

        async function n(e) {
            "image/jpeg" === e.type || e.type;
            const t = "image/png" === e.type;
            e.type;
            if (e.size < 102400) return e;
            const n = [{quality: .8, maxWidth: 1920, maxHeight: 1920}, {
                quality: .8,
                maxWidth: 1600,
                maxHeight: 1600
            }, {quality: .8, maxWidth: 1200, maxHeight: 1200}, {quality: .8, maxWidth: 1e3, maxHeight: 1e3}];
            let o = null, r = e.size;
            for (const a of n) try {
                let n;
                if (t ? (n = await s(e, {...a, format: "image/webp"}), n.size >= e.size && (n = await s(e, {
                    ...a,
                    format: "image/jpeg"
                }))) : n = await s(e, {
                    ...a,
                    format: "image/jpeg"
                }), n.size < r && (o = n, r = n.size), (e.size - n.size) / e.size > .3) break
            } catch (e) {
                console.warn("압축 옵션 실패:", a, e);
                continue
            }
            return o || e
        }

        function s(e, t = {}) {
            const {quality: n = .8, maxWidth: s = 1200, maxHeight: o = 1200, format: r = "image/jpeg"} = t;
            return new Promise(((t, a) => {
                const i = new Image, c = document.createElement("canvas"), l = c.getContext("2d");
                i.onload = () => {
                    let {width: d, height: u} = i;
                    if (d > s || u > o) {
                        const e = Math.min(s / d, o / u);
                        d *= e, u *= e
                    }
                    c.width = d, c.height = u, l.imageSmoothingEnabled = !0, l.imageSmoothingQuality = "high", "image/jpeg" === r && "image/png" === e.type && (l.fillStyle = "#FFFFFF", l.fillRect(0, 0, d, u)), l.drawImage(i, 0, 0, d, u), c.toBlob((e => {
                        e ? t(e) : a(new Error("압축 실패"))
                    }), r, n)
                }, i.onerror = a, i.src = URL.createObjectURL(e)
            }))
        }

        !function () {
            function s(t) {
                var n = window.getSelection();
                n.rangeCount > 0 && t.currentTarget.contains(n.anchorNode) && (e = n.getRangeAt(0))
            }

            document.querySelectorAll(".js_form_cm").forEach((function (e) {
                e.classList.contains("form_cm_no_drag") || (function (e) {
                    ["dragenter", "dragover", "dragleave", "drop", "mouseup", "keyup", "focus"].forEach((t => {
                        const n = e[`__${t}Handlers`];
                        n && Array.isArray(n) && (n.forEach((n => {
                            e.removeEventListener(t, n)
                        })), delete e[`__${t}Handlers`])
                    }))
                }(e), function (e) {
                    var t = e.querySelector('.form_cm_custom_ipt input[type="file"]');
                    t && t.__changeHandler && (t.removeEventListener("change", t.__changeHandler), delete t.__changeHandler)
                }(e), e.addEventListener("mouseup", s), e.addEventListener("keyup", s), e.addEventListener("focus", s), function (e) {
                    let s = !1;
                    const o = {
                        preventDefault: e => {
                            e.preventDefault(), e.stopPropagation()
                        }
                    };
                    o.dragenter = t => {
                        t.preventDefault(), t.stopPropagation(), s = !0, e.classList.add("form_cm_dragover"), e.classList.add("dragover")
                    }, o.dragover = e => {
                        e.preventDefault(), e.stopPropagation()
                    }, o.dragleave = t => {
                        t.preventDefault(), t.stopPropagation();
                        const n = e.getBoundingClientRect(), o = t.clientX, r = t.clientY;
                        (o < n.left || o > n.right || r < n.top || r > n.bottom) && (s = !1, e.classList.remove("form_cm_dragover"), e.classList.remove("dragover"))
                    }, o.drop = async o => {
                        o.preventDefault(), o.stopPropagation(), s = !1, e.classList.remove("form_cm_dragover"), e.classList.remove("dragover");
                        var r = o.dataTransfer.files[0];
                        if (r && r.type.startsWith("image/")) try {
                            const s = r.size, o = await n(r), a = o.size < s ? o : r, i = new FileReader;
                            i.onload = function (n) {
                                const r = e.querySelector(".js_form_cm_editor");
                                r && t(r, n.target.result, s, o.size)
                            }, i.readAsDataURL(a)
                        } catch (e) {
                            console.error("이미지 압축 실패:", e)
                        } else console.log("error drag and drop images")
                    }, ["dragenter", "dragover", "dragleave", "drop"].forEach((t => {
                        const n = o[t] || o.preventDefault;
                        e.addEventListener(t, n), e[`__${t}Handlers`] || (e[`__${t}Handlers`] = []), e[`__${t}Handlers`].push(n)
                    }))
                }(e))
            }))
        }(), document.querySelectorAll(".js_btn_remove_img").forEach((function (e) {
            e.__removeHandler && e.removeEventListener("click", e.__removeHandler), e.__removeHandler = function () {
                this.parentElement.remove()
            }, e.addEventListener("click", e.__removeHandler)
        })), document.querySelectorAll(".js_form_cm").forEach((function (e) {
            const s = e.querySelector('.form_cm_custom_ipt input[type="file"]');
            s && (s.__changeHandler && s.removeEventListener("change", s.__changeHandler), s.__changeHandler = async function (s) {
                const o = s.target.files[0];
                if (o && o.type.startsWith("image/")) try {
                    const s = o.size, r = await n(o), a = r.size < s ? r : o, i = new FileReader;
                    i.onload = function (n) {
                        const o = e.querySelector(".js_form_cm_editor");
                        o && t(o, n.target.result, s, r.size)
                    }, i.readAsDataURL(a)
                } catch (e) {
                    console.error("이미지 압축 실패:", e)
                }
                s.target.value = ""
            }, s.addEventListener("change", s.__changeHandler))
        }))
    }

    function o() {
        var e = document.querySelectorAll(".js_form_cm_textarea");

        function t(e, t) {
            if (e.classList.contains("search_input")) return void (e.style.height = "48px");
            const n = window.getComputedStyle(e), s = parseFloat(n.paddingTop) || 0,
                o = parseFloat(n.paddingBottom) || 0, r = parseFloat(n.minHeight) || 0, a = n.boxSizing;
            if (t && (null == e.value || 0 === e.value.trim().length)) return void (e.style.height = r ? r + "px" : "");
            e.style.height = "auto";
            let i = e.scrollHeight;
            "content-box" === a && (i -= s + o);
            const c = Math.max(r, i);
            e.style.height = c + "px"
        }

        e.forEach((function (e) {
            !function (e) {
                const n = e.closest(".js_form_cm")?.querySelector(".form_cm_count .current");
                e.addEventListener("input", (function () {
                    const e = this.value.length;
                    n && (n.textContent = e), t(this)
                }))
            }(e), t(e, !0)
        })), window.addEventListener("resize", (function () {
            e.forEach((function (e) {
                t(e)
            }))
        }))
    }

    window.unLockScroll = e, window.initPopup = t, window.initFileDragDrop = s, window.characterCountTextarea = o;

    function r() {
        document.querySelectorAll("a").forEach((e => {
            e.addEventListener("click", (function (t) {
                "true" === e.dataset.newtab && (t.preventDefault(), e._opened || (e._opened = !0, window.open(e.href, "_blank", "noopener,noreferrer")))
            }))
        }))
    }

    function a(e = document) {
        e.querySelectorAll(".comment_media .swiper").forEach((e => {
            e.swiper && e.swiper.destroy(!0, !0);
            const t = e.closest(".comment_media"), n = t ? t.querySelector(".btn_swiper_next") : null,
                s = t ? t.querySelector(".btn_swiper_prev") : null,
                o = {slidesPerView: "auto", watchOverflow: !0, breakpoints: {1025: {slidesPerView: "auto"}}};
            n && s && (o.navigation = {nextEl: n, prevEl: s}), new Swiper(e, o)
        }))
    }

    function i(e) {
        e && a(e)
    }

    function c(e = document) {
        const t = e.querySelectorAll(".comment_detail");
        if (!t) return;
        const n = e.querySelectorAll(".comment_detail_more_btn");
        t.forEach((e => {
            const t = e.querySelector(".comment_detail_text");
            if (!t) return;
            t.textContent = t.textContent.trim();
            t.scrollHeight > t.clientHeight && e.classList.add("is_more")
        })), n.forEach((e => {
            e.addEventListener("click", (() => {
                e.closest(".comment_detail").classList.add("is_expanded")
            }))
        }))
    }

    function l(e) {
        let t = window.localStorage.getItem("postIndex");
        window.localStorage.getItem("isToastClose") || (t ? (t = JSON.parse(t), t.includes(e) ? document.querySelector(".toast.type_wallpaper").classList.remove("is_show") : (d(e), document.querySelector(".toast.type_wallpaper").classList.contains("is_show") || document.querySelector(".toast.type_wallpaper").classList.add("is_show"))) : (d(e), document.querySelector(".toast.type_wallpaper").classList.add("is_show")))
    }

    function d(e) {
        let t = window.localStorage.getItem("postIndex");
        t = t ? JSON.parse(t) : [], t.includes(e) || (t.push(e), window.localStorage.setItem("postIndex", JSON.stringify(t)))
    }

    window.initDynamicCommentItem = i;
    let u = {}, m = !1, _ = null;

    function p() {
        Object.values(u).forEach((e => e.destroy(!0, !0))), u = {}, document.querySelectorAll(".popup_detail_media_image").forEach((function (e) {
            const t = e.getAttribute("id"), n = e.querySelector(".swiper_popup_media_image"),
                s = e.querySelectorAll(".js_btn_change_item");
            let o;
            const r = "popup_detail_media_image" === t && Array.isArray(window.galleryPopupVirtualSlides) ? window.galleryPopupVirtualSlides : null;
            o = s.length > 0 ? new Swiper(n, {
                navigation: {
                    nextEl: `#${t} .swiper-button-next`,
                    prevEl: `#${t} .swiper-button-prev`
                }, on: {
                    slideChange: function () {
                        s.forEach((e => e.classList.remove("is_selected"))), s[this.activeIndex] && s[this.activeIndex].classList.add("is_selected")
                    }
                }
            }) : r && r.length > 0 ? (function () {
                const s = {};
                r.forEach(((e, t) => {
                    s[String(e.postIdx)] = t
                })), e._virtualPostIdxMap = s;
                const V = r.slice();
                if (r.length > 1) while (V.length < 4) V.push.apply(V, r);
                return new Swiper(n, {
                    loop: r.length > 1,
                    loopedSlides: Math.min(V.length, 5),
                    navigation: {nextEl: `#${t} .swiper-button-next`, prevEl: `#${t} .swiper-button-prev`},
                    virtual: {
                        enabled: !0,
                        slides: V,
                        renderSlide: function (e) {
                            return `<div class="swiper-slide" data-post-idx="${e.postIdx}"><img src="${e.imageUrl}" loading="lazy" alt=""></div>`
                        }
                    },
                    on: {
                        slideChangeTransitionEnd: function () {
                            const e = this.slides[this.activeIndex];
                            e && e.dataset.postIdx && l(e.dataset.postIdx)
                        }
                    }
                })
            })() : new Swiper(n, {
                loop: !0,
                loopedSlides: 1,
                navigation: {nextEl: `#${t} .swiper-button-next`, prevEl: `#${t} .swiper-button-prev`},
                on: {
                    slideChangeTransitionEnd: function () {
                        l(this.slides[this.activeIndex].dataset.postIdx)
                    }
                }
            }), u[t] = o
        })), m || (document.addEventListener("click", (function (e) {
            if (e.target.matches(".popup_detail_media_image .js_btn_change_item") || e.target.closest(".popup_detail_media_image .js_btn_change_item")) {
                const t = e.target.matches(".js_btn_change_item") ? e.target : e.target.closest(".js_btn_change_item"),
                    n = t.closest(".popup_detail_media_image"), s = n.getAttribute("id"), o = u[s];
                if (o) {
                    const e = Array.from(t.parentElement.parentElement.children).indexOf(t.parentElement);
                    o.slideTo(e), n.querySelectorAll(".js_btn_change_item").forEach((e => e.classList.remove("is_selected"))), t.classList.add("is_selected")
                }
            }
        })), document.body.addEventListener("click", (function (e) {
            const t = e.target.closest(".js_events_media_popup");
            if (!t) return;
            const n = t.dataset.popupImageIndex, s = t.getAttribute("data-popup-target"), o = t.dataset.postIdx;
            if ("#popup_detail_media" == s) {
                const e = t.dataset.youtubeId;
                document.querySelector("#popup_detail_media .detail_media").src = `https://www.youtube.com/embed/${e}?enablejsapi=1`
            }
            if (void 0 !== n && s) {
                const e = s.replace("#", ""), t = u[e];
                if ("#popup_detail_media_image" == s && l(o), t) {
                    const s = document.querySelector(`#${e} .swiper_popup_media_image`);
                    if (s) {
                        s.style.opacity = "0";
                        requestAnimationFrame(function () {
                            t.update();
                            if (t.params.virtual && t.params.virtual.enabled) {
                                const i = document.getElementById(e), a = i && i._virtualPostIdxMap ? i._virtualPostIdxMap : {},
                                    r = a[String(o)];
                                setTimeout((() => {
                                    r >= 0 && (t.params.loop && "function" == typeof t.slideToLoop ? t.slideToLoop(r, 0, !1) : t.slideTo(r, 0))
                                }), 50)
                            } else if (t.params.loop) {
                                const e = String(o);
                                const n = t.slides;
                                let s = -1;
                                for (let t = 0; t < n.length; t++) {
                                    const o = n[t];
                                    if (o.dataset.postIdx === e) {
                                        s = parseInt(o.getAttribute("data-swiper-slide-index"));
                                        break
                                    }
                                }
                                setTimeout((() => {
                                    "function" == typeof t.slideToLoop && s >= 0 && t.slideToLoop(s, 0, !1)
                                }), 50)
                            } else t.slideTo(parseInt(n), 0);
                        });
                        const r = document.querySelectorAll(`#${e} .js_btn_change_item`);
                        r.forEach((e => e.classList.remove("is_selected"))), r[n] && r[n].classList.add("is_selected"), setTimeout((() => {
                            s.style.opacity = "1"
                        }), 100)
                    }
                }
            }
        })), m = !0)
    }

    window.hadleMediaSwiper = p, window.addEventListener("resize", (function () {
        n(), r(), c(), window.innerWidth > 1024 && (document.querySelector("body").classList.remove("scroll_lock"), document.querySelector(".lnb_inner") && document.querySelector(".lnb_inner").classList.contains("is_show") && document.querySelector(".lnb_inner").classList.remove("is_show"))
    })), document.addEventListener("DOMContentLoaded", (function () {
        var l, d;
        !function () {
            const e = document.querySelectorAll(".select_area");

            function t(e) {
                document.querySelectorAll('.select_btn[aria-expanded="true"]').forEach((t => {
                    t !== e && (t.setAttribute("aria-expanded", "false"), t.closest(".select_box").querySelector(".select_options").classList.remove("is_open"))
                }))
            }

            e.length && (document.addEventListener("click", (function (n) {
                Array.from(e).some((e => e.contains(n.target))) || t()
            })), document.body.addEventListener("click", (function (e) {
                const n = e.target;
                if (n.matches(".select_btn") || n.closest(".select_btn")) {
                    const s = n.matches(".select_btn") ? n : n.closest(".select_btn");
                    if (s.disabled) return;
                    e.stopPropagation();
                    const o = "true" === s.getAttribute("aria-expanded");
                    t(o ? null : s), s.setAttribute("aria-expanded", !o);
                    const r = s.closest(".select_area").querySelector(".select_options");
                    r && r.classList.toggle("is_open", !o)
                }
                if (n.matches(".select_option") || n.closest(".select_option")) {
                    const t = n.matches(".select_option") ? n : n.closest(".select_option");
                    e.stopPropagation();
                    const s = t.closest(".select_area"), o = s.querySelector('input[type="hidden"]'),
                        r = s.querySelector(".select_text"), a = s.querySelector(".select_btn"),
                        i = s.querySelector(".select_options"), c = s.querySelectorAll(".select_option");
                    if (!(a && o && r && i && c.length)) return;
                    const l = t.dataset.value, d = t.textContent.trim();
                    o.value = l, r.textContent = d, r.classList.add("selected"), a.setAttribute("aria-expanded", "false"), i.classList.remove("is_open")
                }
            })), document.body.addEventListener("keydown", (function (e) {
                const t = e.target;
                if (t.matches(".select_btn") && !t.disabled) if ("Enter" === e.key || " " === e.key) e.preventDefault(), t.click(); else if ("Escape" === e.key) {
                    t.setAttribute("aria-expanded", "false");
                    const e = t.closest(".select_area").querySelector(".select_options");
                    e && e.classList.remove("is_open")
                }
            })))
        }(), t(), document.querySelectorAll(".btn_toggle_info").forEach((e => {
            e.addEventListener("click", (function () {
                const e = "true" === this.getAttribute("aria-expanded"), t = this.getAttribute("aria-controls"),
                    n = document.getElementById(t);
                this.setAttribute("aria-expanded", !e), n.classList.toggle("is_expanded");
                const s = this.closest(".cookies_item_header");
                s && (s.style.borderBottomColor = e ? "transparent" : "var(--color-g2)")
            }))
        })), document.body.addEventListener("click", (function (e) {
            const t = e.target;
            if (t.matches("#cookiesExpandedPopup .popup_footer .btn_outline") && document.querySelectorAll('#cookiesExpandedPopup input[type="checkbox"]:not([disabled])').forEach((e => {
                e.checked = !1
            })), t.matches("#cookiesPopup .btn_close")) {
                const e = document.querySelector("#cookiesPopup");
                e && (e.style.display = "none")
            }
        })), document.querySelectorAll(".search_input_area").forEach((function (e) {
            const t = e.querySelector(".search_input"), n = e.querySelector(".btn_clear"),
                s = e.querySelector(".current");
            t && t.addEventListener("input", (function () {
                const e = this.value.length;
                s && (s.textContent = e), e > 0 ? (t.closest(".search_input_area").classList.add("is_typing"), n && n.classList.add("is_show")) : (t.closest(".search_input_area").classList.remove("is_typing"), n && n.classList.remove("is_show"))
            })), n && ("" != t.value && n.classList.add("is_show"), n.addEventListener("click", (function (e) {
                e.preventDefault(), t.value = "", n.classList.remove("is_show"), s && (s.textContent = "0")
            })))
        })), n(), document.querySelector(".js_btn_top") && document.querySelector(".js_btn_top").addEventListener("click", (function () {
            window.scrollTo(0, 0)
        })), document.querySelectorAll("[contenteditable]").forEach((function (e) {
            e.addEventListener("blur", (function (e) {
                e.target.innerHTML.trim().length || e.target.textContent.trim().length || (e.target.innerHTML = "")
            }))
        })), document.addEventListener("click", (function (e) {
            if (e.target.matches(".js_user_info_btn_more") || e.target.closest(".js_user_info_btn_more")) {
                e.stopPropagation();
                const t = (e.target.matches(".js_user_info_btn_more") ? e.target : e.target.closest(".js_user_info_btn_more")).parentElement.querySelector(".js_user_info_action_detail"),
                    n = t && t.classList.contains("is_show");
                document.querySelectorAll(".js_user_info_action_detail").forEach((e => {
                    e.classList.remove("is_show")
                })), t && !n && t.classList.add("is_show")
            } else e.target.closest(".js_user_info_btn_more") || e.target.closest(".js_user_info_action_detail") || document.querySelectorAll(".js_user_info_action_detail").forEach((e => {
                e.classList.remove("is_show")
            }))
        })), s(), o(), document.querySelectorAll(".toast").forEach((function (e) {
            e.addEventListener("toastShown", (() => {
                setTimeout((() => {
                    e.classList.remove("is_show")
                }), 3e3)
            }))
        })), document.body.addEventListener("change", (function (e) {
            const t = e.target;
            if (t.matches('input[name="report_reason"]')) {
                const e = t.closest(".popup"), n = e.querySelector(".popup_footer .btn:last-of-type"),
                    s = e.querySelector(".js_form_cm_textarea");
                t.checked && "other_reason" === t.id ? (document.querySelector(".search_input_area").classList.add("is_show"), s.value.trim().length >= 10 ? n.removeAttribute("disabled") : n.setAttribute("disabled", !0)) : (document.querySelector(".search_input_area").classList.remove("is_show"), n.removeAttribute("disabled"))
            }
        })), document.body.addEventListener("input", (function (e) {
            const t = e.target;
            if (t.matches(".js_form_cm_textarea")) {
                const e = t.closest(".popup");
                if (!e) return;
                const n = e.querySelector("#other_reason"), s = e.querySelector(".popup_footer .btn:last-of-type");
                n && n.checked && s && (t.value.trim().length >= 10 ? s.removeAttribute("disabled") : s.setAttribute("disabled", !0))
            }
        })), document.querySelector(".toast_btn_remove") && document.querySelector(".toast_btn_remove").addEventListener("click", (function () {
            this.closest(".toast").classList.remove("is_show"), window.localStorage.setItem("isToastClose", !0)
        })), (l = document.querySelectorAll(".js_table_sticky_col")).length > 0 && l.forEach((function (e) {
            e.parentElement.addEventListener("scroll", (function () {
                this.scrollLeft > 0 ? this.classList.add("is_table_covered") : this.classList.remove("is_table_covered")
            }))
        })), (d = document.querySelectorAll(".table_box_info")).length > 0 && d.forEach((function (e) {
            e.addEventListener("scroll", (function () {
                this.scrollLeft > 0 ? this.classList.add("is_table_covered") : this.classList.remove("is_table_covered")
            }))
        })), document.querySelector(".js_btn_comment") && document.querySelector(".js_btn_comment").addEventListener("click", (function () {
            var e = window.innerWidth > 1024 ? 120 : 50,
                t = document.querySelector(".js_section_comment").getBoundingClientRect().top + window.pageYOffset - e;
            window.scrollTo({top: t})
        })), document.querySelectorAll(".js_lnb_btn").forEach((function (e) {
            e.addEventListener("click", (function () {
                var e = this.parentElement, t = e.parentElement.querySelectorAll(".lnb_item"),
                    n = Array.from(t).indexOf(e);
                e.querySelector(".lnb_depth") && (t.forEach((function (e, t) {
                    n != t && e.classList.remove("is_active")
                })), e.classList.toggle("is_active"))
            }))
        })), function () {
            if (document.querySelector(".js_lnb_toggle")) {
                var e = document.querySelector(".lnb_inner");
                document.querySelectorAll(".js_lnb_toggle").forEach((function (t) {
                    t.addEventListener("click", (function () {
                        e.classList.toggle("is_show"), document.querySelector("body").classList.toggle("scroll_lock")
                    }))
                }))
            }
        }(), function () {
            var e = document.querySelectorAll(".gnb_item.is_depth");
            if (e) {
                var t = null;
                e.forEach(((n, s) => {
                    const o = n.querySelector(".gnb_link");
                    let r = !1;
                    n.addEventListener("mouseenter", (() => {
                        r = !0, t && e[t].classList.remove("is_open")
                    })), n.addEventListener("mouseleave", (() => {
                        r = !1
                    })), o.addEventListener("focus", (() => {
                        r || (n.classList.add("is_open"), t = s)
                    })), n.addEventListener("focusout", (e => {
                        setTimeout((() => {
                            n.contains(document.activeElement) || n.classList.remove("is_open")
                        }), 50)
                    }))
                }))
            }
        }(), document.querySelector(".js_btn_search_form") && document.querySelector(".js_btn_search_form").addEventListener("click", (function () {
            this.parentElement.classList.toggle("is_show")
        })), document.querySelector(".js_btn_close_search") && document.querySelector(".js_btn_close_search").addEventListener("click", (function () {
            this.closest(".box_tab_search").classList.remove("is_show")
        })), p(), _ || (_ = new Swiper(".box_tab_swiper .swiper", {
            slidesPerView: "auto",
            freeMode: !0,
            spaceBetween: 6,
            navigation: {nextEl: ".box_tab_swiper .btn_swiper_next", prevEl: ".box_tab_swiper .btn_swiper_prev"},
            breakpoints: {1025: {spaceBetween: 8}}
        })), function () {
            if (window.innerWidth > 768) return;
            const e = document.querySelector(".tab_wrapper .tab_btn.is_active");
            e && e.scrollIntoView({behavior: "smooth", block: "nearest", inline: "center"})
        }(), a(), c(), e(), function () {
            const e = document.querySelector(".comment_box");
            if (!e) return;
            new MutationObserver((e => {
                e.forEach((e => {
                    "childList" === e.type && e.addedNodes.forEach((e => {
                        if (e.nodeType === Node.ELEMENT_NODE && (e.classList?.contains("comment_item") || e.querySelector?.(".comment_item"))) {
                            const t = (e.classList?.contains("comment_item"), e);
                            setTimeout((() => {
                                i(t), c(t)
                            }), 100)
                        }
                    }))
                }))
            })).observe(e, {childList: !0, subtree: !0})
        }(), r(), function () {
            const e = document.querySelectorAll(".section_comment .js_form_cm_textarea");
            e.length && e.forEach((e => {
                const t = parseInt(e.getAttribute("maxlength"), 10) || 500;
                e.addEventListener("beforeinput", (n => {
                    e.value.length >= t && "deleteContentBackward" !== n.inputType && n.preventDefault()
                })), e.addEventListener("input", (() => {
                    let n = e.value;
                    n.length > t && (e.value = n.slice(0, t), n = e.value);
                    const s = e.nextElementSibling?.querySelector(".current");
                    s && (s.textContent = n.length)
                }))
            }))
        }(), function () {
            const e = document.querySelectorAll(".btn_edit_id");
            e.length && e.forEach((function (e) {
                e.addEventListener("click", (function () {
                    const t = e.closest(".user_card")?.querySelector(".search_input_box .search_input");
                    if (!t) return;
                    const n = t.value.length,
                        s = e.closest(".user_card")?.querySelector(".search_input_helper .count_text .current");
                    s && (s.textContent = n)
                }))
            }))
        }();
    }))
}(), function () {
    "use strict";
    var e = 0;

    function t() {
        const t = window.scrollY, s = document.querySelector(".js-header"),
            o = document.querySelector(".header_account_info"), r = document.querySelector(".js_el_sticky_top"),
            a = document.querySelector(".header_navbar"), i = document.querySelector(".container")?.offsetTop,
            c = document.querySelector(".aside");
        if (!s) return;
        const l = t > i, d = e > window.scrollY && l, u = s.offsetHeight, m = Math.min(t / (i + u / 2), 1);
        var _;
        n(s, "is_scroll", l), n(a, "is_scroll", l), n(s, "is_scroll_up", d), n(a, "is_scroll_up", d), n(c, "is_scroll_up", d), n(r, "has_header", d), n(r, "is_el_sticky", t > u), l && (document.querySelectorAll('.select_btn[aria-expanded="true"]').forEach((e => {
            e !== _ && (e.setAttribute("aria-expanded", "false"), e.closest(".select_box").querySelector(".select_options").classList.remove("is_open"))
        })), o && o.classList.remove("is_show")), e = window.scrollY;
        const p = document.querySelector(".box_graph"), h = document.querySelectorAll(".box_graph .item_graph");
        if (!p) return;
        const f = p.dataset.translatey;
        p.style.transform = `translateY(${f * m}px)`, h.forEach((e => {
            const t = e.dataset.translatey;
            e.style.transform = `translateY(${t * m}px)`
        }))
    }

    function n(e, t, n) {
        e && e.classList.toggle(t, n)
    }

    document.addEventListener("scroll", (function () {
        t()
    })), window.addEventListener("resize", (function () {
        window.innerWidth > 1024 && document.querySelector(".js_btn_hamburger") && document.querySelector(".js_btn_hamburger").classList.contains("is_open") && document.querySelector("body").classList.remove("scroll_lock")
    })), document.addEventListener("DOMContentLoaded", (function () {
        var e;
        t(), function () {
            const e = document.querySelector(".js_btn_hamburger"), t = document.querySelector(".js_gnb");
            e && t && (e.addEventListener("click", (function () {
                const e = this.classList.contains("is_open");
                document.body.classList.toggle("scroll_lock", !e), this.classList.toggle("is_open", !e), t.classList.toggle("is_show", !e)
            })), t.addEventListener("click", (function (n) {
                n.target.closest(".gnb_item") && e.classList.contains("is_open") && (document.body.classList.remove("scroll_lock"), e.classList.remove("is_open"), t.classList.remove("is_show"))
            })))
        }(), (e = document.querySelectorAll(".js_btn_show_account")).length && e.forEach((function (e) {
            e.addEventListener("click", (function () {
                var e = this.parentElement.querySelector(".header_account_info");
                e && e.classList.toggle("is_show")
            }))
        })), document.querySelectorAll(".js_btn_close_layer").forEach((function (e) {
            e.addEventListener("click", (function () {
                this.parentElement.classList.remove("is_show")
            }))
        })), document.querySelectorAll(".js_gnb_link").forEach((e => {
            e.addEventListener("click", (function (e) {
                const t = this.dataset.href;
                t && window.open(t, "_blank", "noopener,noreferrer")
            }))
        }))
    }))
}();

class StatusProgressChart {
    constructor() {
        this.chartContainer = document.getElementById("statusChartContainer"), this.pcChart = document.getElementById("pcStatusChart"), this.mobileChart = document.getElementById("mobileStatusChart"), this.legend = document.getElementById("chartLegend"), this.statusColors = {
            "검토 중": "#666668",
            "검토 완료": "#FFB854",
            "반영 예정": "#348CC7",
            "반영 완료": "#34C759"
        }, this.notSelected = {"검토 중": "#CCCCCE", "검토 완료": "#0000000D", "반영 예정": "#B2B2B4", "반영 완료": "#0000001A"};
        const e = document.querySelectorAll(".status_value_item"), t = [];
        e.forEach((e => {
            const n = e.querySelector(".status").textContent, s = e.querySelector(".percentage").textContent,
                o = "true" === e.dataset.selected;
            t.push({status: n, percentage: s, selected: o})
        })), this.statusData = t, this.init()
    }

    init() {
        this.chartContainer && (this.renderCharts(), this.setupResponsive())
    }

    renderCharts() {
        this.renderPCChart(), this.renderMobileChart(), this.renderLegend()
    }

    createSVGElement(e, t = {}) {
        const n = document.createElementNS("http://www.w3.org/2000/svg", e);
        return Object.entries(t).forEach((([e, t]) => {
            n.setAttribute(e, t)
        })), n
    }

    calculateItemColor(e) {
        return e.selected ? this.statusColors[e.status] : this.notSelected[e.status] || "#CCCCCE"
    }

    addStatusClass(e, t, n = !0) {
        if (!e) return;
        const s = {
            "검토 중": "is_in_review",
            "검토 완료": "is_reviewed",
            "반영 예정": "is_pending",
            "반영 완료": "is_completed"
        }[t] || "";
        s && e.classList.add(s), n || e.classList.add("is_false")
    }

    adjustPercentages(e, t = !1) {
        let n = e.map((e => ({...e, adjustedPercentage: e.percentage > 0 ? Math.max(e.percentage, 12) : 0})));
        n = n.map((e => ({...e, adjustedPercentage: e.adjustedPercentage > 0 ? Math.round(e.adjustedPercentage) : 0})));
        let s = n.reduce(((e, t) => e + t.adjustedPercentage), 0);
        if (s > 100) {
            let e = s - 100;
            const t = n.filter((e => e.adjustedPercentage > 12)).sort(((e, t) => e.adjustedPercentage - t.adjustedPercentage));
            for (let n of t) {
                if (e <= 0) break;
                const t = n.adjustedPercentage - 12, s = Math.min(t, e);
                n.adjustedPercentage -= s, e -= s
            }
        }
        if (s = n.reduce(((e, t) => e + t.adjustedPercentage), 0), s < 100) {
            const e = 100 - s, t = n.findIndex((e => "반영 완료" === e.status));
            if (t >= 0 && n[t].percentage > 0) n[t].adjustedPercentage += e; else {
                const t = n.map((e => e.adjustedPercentage)).lastIndexOf(Math.max(...n.map((e => e.adjustedPercentage))));
                t >= 0 && (n[t].adjustedPercentage += e)
            }
        }
        return n
    }

    renderPCChartText(e, t, n, s) {
        const o = Number(t.percentage);
        if (0 === o) return;
        const r = this.createSVGElement("g", {"pointer-events": "none"}), a = this.createSVGElement("text", {
            x: n + s / 2 - 4,
            y: 38,
            "text-anchor": "middle",
            fill: "white",
            "font-family": "Pretendard Variable, sans-serif",
            "font-size": "16"
        }), i = this.createSVGElement("tspan", {"font-weight": "600"});
        i.textContent = t.status + " ", a.appendChild(i);
        const c = this.createSVGElement("tspan", {"font-weight": "400"});
        c.textContent = `${Math.round(o)}%`, a.appendChild(c), r.appendChild(a), e.appendChild(r), requestAnimationFrame((() => {
            const e = a.getBBox(), t = e.x + e.width + 8, n = this.createSVGElement("path", {
                d: `M${t - 4} 30L${t} 34L${t + 4} 30`,
                stroke: "white",
                "stroke-linecap": "square",
                "stroke-width": "1",
                fill: "none",
                transform: `rotate(-90 ${t} 32)`
            });
            r.appendChild(n)
        }))
    }

    renderPCChart() {
        if (!this.pcChart) return;
        const e = this.pcChart.querySelector(".pc-status-chart");
        e && e.remove();
        const t = this.createSVGElement("svg", {
            width: "100%",
            height: "64",
            viewBox: "0 0 1128 64",
            class: "pc-status-chart"
        }), n = this.adjustPercentages(this.statusData);
        let s = 0;
        n.forEach((e => {
            if (0 === e.percentage) return;
            const n = e.adjustedPercentage / 100 * 1128, o = e.selected, r = this.calculateItemColor(e),
                a = this.createSVGElement("rect", {x: s, y: 0, width: n, height: 64, fill: r});
            if (this.addStatusClass(a, e.status), t.appendChild(a), !o) {
                const o = this.createSVGElement("rect", {x: s, y: 0, width: n, height: 64, fill: "rgba(0,0,0,0.05)"});
                this.addStatusClass(o, e.status, !1), t.appendChild(o)
            }
            this.renderPCChartText(t, e, s, n), s += n
        })), this.pcChart.appendChild(t)
    }

    renderMobileChartText(e, t, n, s, o, r, a, i) {
        if (0 === i) return;
        const c = r + a / 2, l = 100 === i ? 0 : i >= 50 ? .45 * o : .62 * o, d = n + Math.cos(c * Math.PI / 180) * l,
            u = s + Math.sin(c * Math.PI / 180) * l,
            m = this.createSVGElement("g", {"pointer-events": "none", transform: `translate(${d}, ${u})`}),
            _ = this.createSVGElement("text", {
                x: -1,
                y: 0,
                "text-anchor": "middle",
                fill: "white",
                "font-family": "Pretendard Variable, sans-serif",
                "font-weight": "600",
                "font-size": "14"
            });
        _.textContent = t.status, m.appendChild(_), requestAnimationFrame((() => {
            const e = _.getBBox(), t = this.createSVGElement("path", {
                d: "M0 0 L3 3 L0 6",
                stroke: "white",
                "stroke-linecap": "square",
                fill: "none",
                transform: `translate(${e.width / 2 + 2}, -9)`
            });
            m.appendChild(t)
        }));
        const p = this.createSVGElement("text", {
            x: 2,
            y: 12,
            "text-anchor": "middle",
            "dominant-baseline": "middle",
            fill: "white",
            "font-family": "Pretendard, sans-serif",
            "font-weight": "400",
            "font-size": "11"
        });
        p.textContent = `${Math.round(t.percentage)}%`, m.appendChild(p), e.appendChild(m)
    }

    renderMobileChart() {
        if (!this.mobileChart) return;
        const e = this.createSVGElement("svg", {
            width: "292",
            height: "292",
            viewBox: "0 0 292 292",
            class: "mobile-status-chart"
        });
        let t = -90;
        this.adjustPercentages(this.statusData, !0).forEach((n => {
            const s = n.adjustedPercentage;
            if (0 === s) return;
            const o = s / 100 * 360, r = n.selected, a = this.calculateItemColor(n),
                i = this.createSector(146, 146, 146, t, o, a);
            if (this.addStatusClass(i, n.status), e.appendChild(i), !r) {
                const s = this.createSector(146, 146, 146, t, o, "rgba(0,0,0,0.1)");
                this.addStatusClass(s, n.status, !1), e.appendChild(s)
            }
            this.renderMobileChartText(e, n, 146, 146, 146, t, o, s), t += o
        })), this.mobileChart.innerHTML = "", this.mobileChart.appendChild(e)
    }

    createSector(e, t, n, s, o, r) {
        if (o >= 360) {
            const s = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            return s.setAttribute("cx", e), s.setAttribute("cy", t), s.setAttribute("r", n), s.setAttribute("fill", r), s
        }
        const a = s * Math.PI / 180, i = (s + o) * Math.PI / 180,
            c = ["M", e, t, "L", e + Math.cos(a) * n, t + Math.sin(a) * n, "A", n, n, 0, o > 180 ? 1 : 0, 1, e + Math.cos(i) * n, t + Math.sin(i) * n, "Z"].join(" "),
            l = document.createElementNS("http://www.w3.org/2000/svg", "path");
        return l.setAttribute("d", c), l.setAttribute("fill", r), l
    }

    setupResponsive() {
        let e;
        window.addEventListener("resize", (() => {
            clearTimeout(e), e = setTimeout((() => {
                this.renderCharts()
            }), 250)
        }))
    }

    updateData(e) {
        Array.isArray(e) && 0 !== e.length && (this.statusData = e, this.renderCharts())
    }

    selectStatus(e) {
        this.statusData.forEach((t => {
            t.selected = t.status === e
        })), this.renderCharts()
    }

    getCurrentData() {
        return this.statusData
    }

    renderLegend() {
        if (!this.legend) return;
        if (window.innerWidth >= 1024) return void (this.legend.style.display = "none");
        this.legend.innerHTML = "";
        const e = this.statusData.filter((e => e.percentage > 0));
        e.forEach((e => {
            const t = document.createElement("button");
            t.className = "legend_item", t.type = "button", t.addEventListener("click", (() => {
                this.selectOnlyStatus(e.status)
            }));
            const n = document.createElement("div");
            n.className = "legend_color", n.style.backgroundColor = this.calculateItemColor(e);
            const s = document.createElement("div");
            s.className = "legend_text";
            const o = document.createElement("span");
            o.className = "legend_status", o.textContent = e.status;
            const r = document.createElement("span");
            r.className = "legend_percentage", r.textContent = `${Math.round(e.percentage)}%`, s.appendChild(o), s.appendChild(r), t.appendChild(n), t.appendChild(s), this.legend.appendChild(t)
        })), this.legend.style.display = e.length > 0 ? "flex" : "none"
    }
}

/*[- iOS bfcache 복원 시 scroll_lock 클래스 제거 (iOS 26+에서 페이지 이동 후 화면이 굳는 현상 대응) -]*/
window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
        document.body.classList.remove("scroll_lock");
        const openPopups = document.querySelectorAll(".popup.is_show");
        openPopups.forEach(function (p) {
            p.classList.remove("is_show");
            p.setAttribute("aria-hidden", "true");
        });
    }
});

document.addEventListener("DOMContentLoaded", (function () {
    const e = new StatusProgressChart;
    window.statusChart = e
})), window.AdminStatusChartAPI = {
    updateData: function (e) {
        window.statusChart && window.statusChart.updateData(e)
    }, selectStatus: function (e) {
        window.statusChart && window.statusChart.selectStatus(e)
    }, getCurrentData: function () {
        return window.statusChart ? window.statusChart.getCurrentData() : null
    }, refresh: function () {
        window.statusChart && window.statusChart.renderCharts()
    }
};