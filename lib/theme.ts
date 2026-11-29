export const THEME_KEY = "garageh.theme";

export const themeBoot = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_KEY)});var t=s==="light"||s==="dark"?s:"dark";document.documentElement.dataset.theme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",t==="light"?"#e6eaf2":"#0e1014");}catch(e){}})();`;
