export const INTRO_KEY = "prova.introSeen";

export function markIntroPending() {
	try {
		if (localStorage.getItem(INTRO_KEY) !== "true") {
			document.documentElement.dataset.intro = "pending";
		}
	} catch {}
}

export const INTRO_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(INTRO_KEY)})!=="true")document.documentElement.dataset.intro="pending"}catch(e){}`;
