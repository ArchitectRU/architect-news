const url = new URL(location.href);
if (url.pathname.endsWith("/index.html")) {
  url.pathname = url.pathname.slice(0, -"index.html".length);
  history.replaceState(null, "", url);
}
