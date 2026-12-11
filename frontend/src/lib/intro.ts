export const INTRO_KEY = "prova.introSeen";

const SKIP_INTRO_PATTERN = "/(resumo|raio-x)/?$";

export function shouldSkipIntro(pathname: string | null) {
	return new RegExp(SKIP_INTRO_PATTERN).test(pathname ?? "");
}

export function markIntroPending() {
	try {
		if (shouldSkipIntro(location.pathname)) return;
		if (localStorage.getItem(INTRO_KEY) !== "true") {
			document.documentElement.dataset.intro = "pending";
		}
	} catch {}
}

export const INTRO_SCRIPT = `try{if(!new RegExp(${JSON.stringify(SKIP_INTRO_PATTERN)}).test(location.pathname)&&localStorage.getItem(${JSON.stringify(INTRO_KEY)})!=="true")document.documentElement.dataset.intro="pending"}catch(e){}`;
