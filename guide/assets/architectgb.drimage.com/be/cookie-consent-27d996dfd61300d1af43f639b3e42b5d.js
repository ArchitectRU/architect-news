/**
 * GDPR 쿠키 동의 및 추적 스크립트 로더 (proj-atgb-teaser 정책 정렬)
 */
(function (window) {
    'use strict';

    var COOKIE_EXPIRY_DAYS = 365;
    var COOKIE_POPUP_CHECK = 'gdpr';
    var COOKIE_POPUP_AFTER = 'gdpr_after';
    var LEGACY_CONSENT_COOKIE = 'gtgbCookieConsentStatus';

    var GTM_ID = 'GTM-WFD342S2';
    var MATOMO_TAG_ID = 'R8yyzxjz';
    var MATOMO_SCRIPT_VERSION = '20260511';

    var COOKIE_TYPES = [
        { type: 'essential', cookieName: 'gdpr_ess', required: true, used: true },
        { type: 'analytics', cookieName: 'gdpr_ana_per', required: false, used: true },
        { type: 'functional', cookieName: 'gdpr_func', required: false, used: false },
        { type: 'advertising', cookieName: 'gdpr_adv', required: false, used: false }
    ];

    function isTrackingEnabled() {
        var meta = document.querySelector('meta[name="cookie-tracking-enabled"]');
        return meta && meta.getAttribute('content') === 'true';
    }

    function getConsentCookie(name) {
        var nameEQ = name + '=';
        var cookieArray = document.cookie.split(';');
        for (var i = 0; i < cookieArray.length; i++) {
            var c = cookieArray[i];
            while (c.charAt(0) === ' ') {
                c = c.substring(1, c.length);
            }
            if (c.indexOf(nameEQ) === 0) {
                return decodeURIComponent(c.substring(nameEQ.length, c.length));
            }
        }
        return null;
    }

    function setConsentCookie(name, value, days) {
        var date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = name + '=' + encodeURIComponent(value) +
            '; expires=' + date.toUTCString() + '; path=/; SameSite=Lax';
    }

    function deleteConsentCookie(name) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
    }

    function allCheckPreferences(checked) {
        var prefs = {};
        COOKIE_TYPES.forEach(function (item) {
            if (item.required) {
                prefs[item.type] = true;
            } else if (item.used) {
                prefs[item.type] = checked;
            } else {
                prefs[item.type] = false;
            }
        });
        return prefs;
    }

    function hasConsent() {
        return getConsentCookie(COOKIE_POPUP_CHECK) === 'true' ||
            window.localStorage.getItem(COOKIE_POPUP_AFTER) === 'true';
    }

    function getSavedPreferences() {
        var prefs = allCheckPreferences(false);

        COOKIE_TYPES.forEach(function (item) {
            var cookieValue = getConsentCookie(item.cookieName);
            if (cookieValue !== null) {
                prefs[item.type] = cookieValue === 'true';
            } else if (item.required) {
                prefs[item.type] = true;
            }
        });

        return prefs;
    }

    function migrateLegacyConsentCookie() {
        var raw = getConsentCookie(LEGACY_CONSENT_COOKIE);
        if (!raw) {
            return;
        }

        try {
            var legacy = JSON.parse(raw);
            setConsentCookie(COOKIE_POPUP_CHECK, 'true', COOKIE_EXPIRY_DAYS);
            setConsentCookie('gdpr_ess', 'true', COOKIE_EXPIRY_DAYS);
            setConsentCookie('gdpr_ana_per', legacy.analytics ? 'true' : 'false', COOKIE_EXPIRY_DAYS);
            setConsentCookie('gdpr_func', 'false', COOKIE_EXPIRY_DAYS);
            setConsentCookie('gdpr_adv', 'false', COOKIE_EXPIRY_DAYS);
        } catch (e) {
            // ignore malformed legacy cookie
        }

        deleteConsentCookie(LEGACY_CONSENT_COOKIE);
    }

    function persistPreferences(preferences) {
        setConsentCookie(COOKIE_POPUP_CHECK, 'true', COOKIE_EXPIRY_DAYS);
        COOKIE_TYPES.forEach(function (item) {
            setConsentCookie(item.cookieName, preferences[item.type] ? 'true' : 'false', COOKIE_EXPIRY_DAYS);
        });
        window.localStorage.removeItem(COOKIE_POPUP_AFTER);
    }

    function handleAcceptAll() {
        var accepted = allCheckPreferences(true);
        persistPreferences(accepted);
        loadTrackingScripts();
    }

    function handleSave(preferences) {
        persistPreferences(preferences);
        loadTrackingScripts();
    }

    function handleSaveFromUI() {
        var preferences = {
            essential: true,
            analytics: $('#analysisCookies').is(':checked'),
            functional: false,
            advertising: false
        };
        handleSave(preferences);
    }

    function handleRejectAll() {
        setConsentCookie(COOKIE_POPUP_CHECK, 'true', COOKIE_EXPIRY_DAYS);
        COOKIE_TYPES.forEach(function (item) {
            setConsentCookie(item.cookieName, item.required ? 'true' : 'false', COOKIE_EXPIRY_DAYS);
        });
        window.localStorage.removeItem(COOKIE_POPUP_AFTER);
        loadTrackingScripts();
    }

    function handleAfter() {
        window.localStorage.setItem(COOKIE_POPUP_AFTER, 'true');
        loadMatomo();
    }

    function loadMatomo() {
        if (!isTrackingEnabled()) {
            return;
        }
        if (document.getElementById('matomo-script-tag')) {
            return;
        }

        window._paq = window._paq || [];
        window._paq.push(['disableCookies']);

        window._mtm = window._mtm || [];
        window._mtm.push({ 'mtm.startTime': (new Date().getTime()), 'event': 'mtm.Start' });

        var script = document.createElement('script');
        script.id = 'matomo-script-tag';
        script.async = true;
        script.src = 'https://matomo.user-analytics.hybegames.com/js/container_' +
            MATOMO_TAG_ID + '.js?v=' + MATOMO_SCRIPT_VERSION;

        var firstScript = document.getElementsByTagName('script')[0];
        firstScript.parentNode.insertBefore(script, firstScript);
    }

    function loadGtm() {
        if (!isTrackingEnabled()) {
            return;
        }
        if (getConsentCookie('gdpr_ana_per') !== 'true') {
            return;
        }
        if (document.getElementById('gtm-script')) {
            return;
        }

        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

        var script = document.createElement('script');
        script.id = 'gtm-script';
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
        document.head.appendChild(script);

        if (!document.getElementById('gtm-noscript')) {
            var noscript = document.createElement('noscript');
            noscript.id = 'gtm-noscript';
            var iframe = document.createElement('iframe');
            iframe.src = 'https://www.googletagmanager.com/ns.html?id=' + GTM_ID;
            iframe.height = '0';
            iframe.width = '0';
            iframe.style.display = 'none';
            iframe.style.visibility = 'hidden';
            noscript.appendChild(iframe);
            document.body.insertBefore(noscript, document.body.firstChild);
        }
    }

    function loadTrackingScripts() {
        loadMatomo();
        loadGtm();
    }

    function updateConsentPopupUI() {
        if (!hasConsent() || getConsentCookie(COOKIE_POPUP_CHECK) !== 'true') {
            $('#selectAll').prop('checked', false);
            $('.cookie-item:not(:disabled)').prop('checked', false);
            return;
        }

        var prefs = getSavedPreferences();
        $('#analysisCookies').prop('checked', prefs.analytics);

        var totalItems = $('.cookie-item:not(:disabled)').length;
        var checkedItems = $('.cookie-item:not(:disabled):checked').length;
        $('#selectAll').prop('checked', totalItems === checkedItems);
    }

    function initialize() {
        migrateLegacyConsentCookie();

        if (!isTrackingEnabled()) {
            return;
        }

        loadMatomo();

        if (getConsentCookie(COOKIE_POPUP_CHECK) === 'true') {
            loadGtm();
        }
    }

    window.CookieConsent = {
        COOKIE_POPUP_CHECK: COOKIE_POPUP_CHECK,
        COOKIE_POPUP_AFTER: COOKIE_POPUP_AFTER,
        COOKIE_TYPES: COOKIE_TYPES,
        getConsentCookie: getConsentCookie,
        setConsentCookie: setConsentCookie,
        deleteConsentCookie: deleteConsentCookie,
        hasConsent: hasConsent,
        getSavedPreferences: getSavedPreferences,
        handleAcceptAll: handleAcceptAll,
        handleSave: handleSave,
        handleSaveFromUI: handleSaveFromUI,
        handleRejectAll: handleRejectAll,
        handleAfter: handleAfter,
        loadTrackingScripts: loadTrackingScripts,
        updateConsentPopupUI: updateConsentPopupUI,
        initialize: initialize
    };

    // 하위 호환 (default.html 등)
    window.getConsentCookie = getConsentCookie;
    window.parseConsentCookie = function () {
        if (!hasConsent() || getConsentCookie(COOKIE_POPUP_CHECK) !== 'true') {
            return null;
        }
        return getSavedPreferences();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
}(window));
