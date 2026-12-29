import assert from "node:assert/strict";
import { cp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { BACKGROUND_CONTEXT as ctx } from "@earendil-works/pi-roam/v1";
import {
	BROWSER_SKIP,
	DESKTOP,
	type OpenedPage,
	openPage,
	owner,
	TEST_MODEL_PROVIDER,
} from "@earendil-works/pi-roam/v1/testing";
import { openConversation } from "./conversation.ts";
import { chooseTheme, pref, root, route, shot, shown, stage, toggle, workSection } from "./page.ts";

const launch = "[data-prism-creations]",
	back = "[data-photo-back]",
	pick = "[data-photo-pick]",
	raster = "[data-photo-temporary]",
	save = "[data-photo-save-apply]",
	title = "[data-photo-name]";
const style = (mode: string) => `[data-photo-style="${mode}"]`;
const enabled = `!!document.querySelector('[data-prism="creation"]')`;
const image = `getComputedStyle(document.documentElement).getPropertyValue('--prism-image')`;
const sheets = `document.adoptedStyleSheets.filter(sheet=>[...sheet.cssRules].some(rule=>rule.selectorText?.includes('data-prism="creation"'))).length`;
const fits = `[...document.querySelectorAll('[data-prism-panel], [data-prism-panel] button, [data-photo-editor]')].every(e=>e.scrollWidth<=e.clientWidth+1)`;
const album = `Object.entries(localStorage).find(([key])=>key.includes('edikabe.prism.creations'))?.[1]`;
// Synthetic, intentionally asymmetric landscape. No access to anyone's photo library.
async function select(b: OpenedPage["browser"], type = "image/png", drop = false) {
	await b.wait(shown(pick));
	await b.evaluate(`(async()=>{
        const canvas=document.createElement('canvas');canvas.width=360;canvas.height=600;
        const ctx=canvas.getContext('2d');const colors=['#ffc86a','#fef1d8','#9ab0d7','#47669f','#ea7547','#18345b'];
        ctx.fillStyle=colors[2];ctx.fillRect(0,0,360,600);
        ctx.fillStyle=colors[1];ctx.beginPath();ctx.arc(218,266,48,0,Math.PI*2);ctx.fill();
        for(const [x,y,r,i] of [[35,384,146,3],[340,450,178,4],[101,517,192,5]]){
            ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
        }
        const type=${JSON.stringify(type)};const data=type==='invalid'?new Blob(['not a picture']):await new Promise(r=>canvas.toBlob(r,type));
        const dt=new DataTransfer();dt.items.add(new File([data],'do-not-send-private-image.jpg',{type}));
        if(${drop})document.querySelector('[data-photo-drop]').dispatchEvent(new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}));
        else {const input=document.querySelector('[data-photo-file]'); input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));}
        return true;
    })()`);
	await b.wait(shown(type === "invalid" ? "[data-photo-drop] [role=alert]" : style("geometry")));
}

test(
	"Photo workshop · preview, temporary raster, no image storage, fallback on reload",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "fr");
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(shown(toggle));
			await b.click(toggle);
			await b.click("[data-prism-icons]");
			const original = await b.evaluate(image);
			await b.click(launch);
			await b.wait(shown(pick));
			await shot(page, "workshop-start-fr");
			await select(b, "invalid");
			assert.equal(
				await b.evaluate(`document.querySelector('[data-prism-panel]').textContent.includes('do-not-send')`),
				false,
			);
			await select(b);
			assert.equal(await b.evaluate(`document.querySelector('[data-photo-file]')===null`), true);
			assert.equal(await b.evaluate(`document.querySelectorAll('[data-photo-color]').length`), 5);
			assert.equal(await b.evaluate(image), original);
			await b.click('[data-prism-mode="dark"]');
			await shot(page, "workshop-photo-fr");
			await b.click(style("print"));
			await b.click('[data-photo-level="vivid"]');
			await b.click('[data-photo-color="3"]');
			await b.click('[data-prism-mode="artwork"]');
			await shot(page, "workshop-print-fr");
			assert.ok(await b.evaluate(fits));
			await b.click(raster);
			await b.wait(enabled);
			assert.ok(await b.evaluate(`${image}.includes('data:image/png')`));
			assert.ok(
				await b.evaluate(`!!document.querySelector('[data-prism="creation"][data-icons][data-light="vivid"]')`),
			);
			assert.ok(
				await b.evaluate(
					`getComputedStyle(document.querySelector('main')).backgroundImage.includes('data:image/png')`,
				),
			);
			await b.click(toggle);
			await b.wait(`!!document.querySelector('[data-prism="aurora"][data-icons][data-light="balanced"]')`);
			assert.equal(await b.evaluate(image), original);
			await b.click(launch);
			await select(b, "image/jpeg", true);
			const sample = `getComputedStyle(document.querySelector('[data-preview]')).backgroundImage`;
			await b.wait(`${sample}.includes('data:image/jpeg')`);
			await b.evaluate(
				`(()=>{const e=document.querySelector('[data-photo-crop]');window.initial=${sample};Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'5');e.dispatchEvent(new Event('input',{bubbles:true}));return true;})()`,
			);
			await b.wait(`${sample}!==window.initial`);
			await b.click(raster);
			await b.wait(enabled);
			await b.click('[data-prism-level="soft"]');
			await b.click("[data-prism-icons]");
			assert.equal(await b.evaluate(`!!${album}`), false);
			assert.equal(
				await b.evaluate(
					`/do-not-send|data:image\\/|;base64,/.test(JSON.stringify([localStorage,sessionStorage]))`,
				),
				false,
			);
			await b.click("[data-me-close]");
			await b.wait(`!document.querySelector('[data-prism-panel]')`);
			assert.ok(await b.evaluate(`${image}.includes('data:image/jpeg')`));
			await b.reload();
			await b.wait(`!!document.querySelector('[data-prism="aurora"][data-icons][data-light="balanced"]')`);
			assert.equal(await b.evaluate(image), original);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Photo workshop · saved colors, English/French, rename, delete, native settings",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "en");
			await pref(page, "theme", "light");
			await page.open(route);
			// The modal and the composer both initialize focus after first paint.
			// Wait for that handoff before sending an actual Enter key.
			await b.wait(shown(launch));
			await b.settled(launch);
			await b.evaluate(`(async()=>{
                const finite=document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1);
                await Promise.allSettled(finite.map(a=>a.finished));
                await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
                document.querySelector('${launch}').focus();
            })()`);
			assert.ok(await b.evaluate(`document.activeElement.matches('${launch}')`));
			await b.enter();
			await select(b, "image/webp");
			await b.click(style("geometry"));
			await b.wait(shown(title));
			await b.click(save);
			assert.ok(await b.evaluate(`document.activeElement.matches('${title}')`));
			await b.type(title, "Midnight");
			await b.click(style("photo"));
			await b.click(style("geometry"));
			assert.equal(await b.evaluate(`document.querySelector('${title}').value`), "Midnight");
			await b.click('[data-photo-color="2"]');
			await b.click('[data-photo-level="soft"]');
			await shot(page, "workshop-geometry-en");
			await pref(page, "language", "fr");
			await b.wait(`document.querySelector('${save}').textContent.includes('Enregistrer')`);
			await shot(page, "workshop-geometry-fr");
			await b.click("[data-photo-save]");
			await b.wait(shown('[data-creation="c1"]'));
			assert.equal(await b.evaluate(`!!document.querySelector('[data-prism]')`), false);
			const record = await b.evaluate<string>(album);
			assert.ok(record.includes("Midnight"));
			assert.doesNotMatch(record, /base64|data:image|do-not-send|blob:/);
			await b.click('[data-creation="c1"]');
			await b.click(save);
			await b.wait(enabled);
			await b.wait(`${image}.includes('data:image/svg+xml')`);
			assert.ok(await b.evaluate(`!!document.querySelector('[data-prism="creation"][data-light="soft"]')`));
			await b.click("[data-prism-icons]");
			await b.click('[data-prism-level="vivid"]');
			await b.reload();
			await b.wait(`!!document.querySelector('[data-prism="creation"][data-light="vivid"][data-icons]')`);
			await b.click(launch);
			await b.click('[data-creation="c1"]');
			assert.ok(await b.evaluate(`document.querySelector('${save}').disabled`));
			await b.evaluate(`document.querySelector('${title}').select()`);
			await b.call("Input.insertText", { text: "Midnight 2" });
			await b.click(save);
			await b.wait(`document.querySelector('[data-prism-panel]').textContent.includes('Midnight 2')`);
			await chooseTheme(page, "kyoto");
			await b.wait(`!!document.querySelector('[data-prism="kyoto"][data-light="vivid"][data-icons]')`);
			assert.equal(await b.evaluate(`${image}.includes('data:image')`), false);
			await b.click("[data-prism-back]");
			await b.click(launch);
			await b.click('[data-creation="c1"]');
			await b.click("[data-photo-delete]");
			await b.click("[data-photo-cancel]");
			assert.ok(await b.evaluate(`document.activeElement.matches('[data-photo-delete]')`));
			await b.click("[data-photo-delete]");
			await b.click("[data-photo-confirm]");
			await b.wait(shown(pick));
			assert.equal(await b.evaluate(`!!${album}`), false);
			await b.click(back);
			await b.wait(`document.activeElement.matches('${launch}')`);
			assert.ok(await b.evaluate(`!!document.querySelector('[data-prism="kyoto"]')`));
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

for (const width of [320, 390, 820])
	test(`Workshop · ${width}px · responsive and reversible`, { skip: BROWSER_SKIP }, async () => {
		const page = await openPage(
			{ plugins: [root], as: owner, viewport: { width, height: 855, phone: width < 500 } },
			ctx,
		);
		const b = page.browser;
		try {
			await pref(page, "language", "fr");
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(shown(launch));
			assert.ok(await b.evaluate(fits));
			await b.click(launch);
			await select(b);
			await b.click(style("geometry"));
			await b.wait(shown(title));
			await b.settled(style("geometry"));
			assert.ok(await b.evaluate(fits));
			await shot(page, `workshop-${width}`);
			if (width === 820) {
				await b.click(workSection);
				await b.click('[data-prism-section="themes"]');
				await b.wait(shown(title));
			}
			await b.click(back);
			await b.wait(shown(pick));
			await b.click(back);
			await b.wait(shown(launch));
			assert.equal(await b.evaluate(enabled), false);
			assert.equal(await b.evaluate(`!!${album}`), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	});

test(
	"Workshop · a failed write stays on this page and preserves the user’s previous selection",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await pref(page, "language", "en");
			await page.open(route);
			await b.wait(shown(toggle));
			await b.click(toggle);
			await b.wait(`!!document.querySelector('[data-prism="aurora"]')`);
			await b.evaluate(`(()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){
        if(key.includes('edikabe.prism.creations'))throw new DOMException('Full','QuotaExceededError');
        return set.call(this,key,value);
    };return true;})()`);
			await b.click(launch);
			await select(b);
			await b.click(style("geometry"));
			await b.type(title, "Draft");
			await b.click(save);
			await b.wait(enabled);
			assert.ok(
				await b.evaluate(`document.querySelector('[data-prism-panel] output')?.textContent.includes('storage')`),
			);
			assert.equal(await b.evaluate(`!!${album}`), false);
			await b.reload();
			await b.wait(`!!document.querySelector('[data-prism="aurora"]')`);
			await b.click(launch);
			await b.wait(shown(pick));
			assert.equal(await b.evaluate(`!!document.querySelector('[data-creation]')`), false);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Workshop · real JPEG orientation, image privacy, forced colors and stylesheet cleanup",
	{ skip: BROWSER_SKIP },
	async () => {
		const page = await openPage({ plugins: [root], as: owner, viewport: DESKTOP }, ctx);
		const b = page.browser;
		try {
			await pref(page, "theme", "dark");
			await page.open(route);
			await b.wait(shown(launch));
			await b.click(launch);
			await b.wait(shown(pick));
			assert.equal(await b.evaluate(sheets), 0);
			// EXIF orientation 6 rotates this red-over-blue portrait to blue-left, red-right.
			// Observe the actual file input without invoking an OS dialog or reading the disk.
			await b.call("Page.setInterceptFileChooserDialog", { enabled: true });
			await b.evaluate(`(()=>{
        const input=document.querySelector('[data-photo-file]');
        input.addEventListener('click',()=>window.requested=true,{once:true});
        window.sentPhoto=false;
        const send=WebSocket.prototype.send;
        WebSocket.prototype.send=function(data){
            if(typeof data==='string' && /private-exif|data:image\\/|;base64,/.test(data))window.sentPhoto=true;
            return send.call(this,data);
        };
        performance.clearResourceTimings();return true;
    })()`);
			await b.click(pick);
			assert.ok(await b.evaluate(`window.requested`));
			await b.evaluate(`(async()=>{
        const c=document.createElement('canvas');c.width=90;c.height=160;const g=c.getContext('2d');
        g.fillStyle='red';g.fillRect(0,0,90,80);g.fillStyle='blue';g.fillRect(0,80,90,80);
        const jpeg=await new Promise(r=>c.toBlob(r,'image/jpeg'));
        const orientation=new Uint8Array([255,225,0,34,69,120,105,102,0,0,73,73,42,0,8,0,0,0,1,0,18,1,3,0,1,0,0,0,6,0,0,0,0,0,0,0]);
        const file=new File([jpeg.slice(0,2),orientation,jpeg.slice(2)],'private-exif.jpg',{type:'image/jpeg'});
        const dt=new DataTransfer();dt.items.add(file);const input=document.querySelector('[data-photo-file]');
        input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));return true;
    })()`);
			await b.wait(shown(raster));
			assert.equal(await b.evaluate(`!!document.querySelector('[data-photo-crop]')`), false);
			const result = await b.evaluate(`(async()=>{
        const url=getComputedStyle(document.querySelector('[data-preview]')).backgroundImage.slice(5,-2);
        const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');const g=c.getContext('2d');g.drawImage(img,0,0,200,100);
        const px=x=>Array.from(g.getImageData(x,50,1,1).data);
        return {exif:atob(url.split(',')[1]).includes('Exif'),blue:px(25)[2]>240,red:px(175)[0]>240};
    })()`);
			assert.deepEqual(result, { exif: false, blue: true, red: true });
			await b.click('[data-photo-level="vivid"]');
			await b.click(raster);
			await b.wait(enabled);
			const minVeil = await b.evaluate<number>(
				`(()=>{const s=getComputedStyle(document.body);return parseFloat(s.getPropertyValue('--prism-veil'))-parseFloat(s.getPropertyValue('--prism-sharp-reduction'))})()`,
			);
			assert.ok(minVeil >= 71);
			assert.equal(await b.evaluate(sheets), 1);
			assert.equal(
				await b.evaluate(
					`window.sentPhoto||performance.getEntriesByType('resource').some(r=>r.name.includes('private-exif')||r.transferSize>0&&['fetch','xmlhttprequest','beacon'].includes(r.initiatorType))`,
				),
				false,
			);
			await b.call("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
			await b.wait(
				`matchMedia('(forced-colors:active)').matches && !getComputedStyle(document.querySelector('main')).backgroundImage.includes('data:image')`,
			);
			await b.click(launch);
			await select(b);
			await b.click(style("print"));
			assert.equal(
				await b.evaluate(`getComputedStyle(document.querySelector('${style("print")}')).textDecorationLine`),
				"underline",
			);
			await b.click(back);
			await b.click(back);
			await b.call("Emulation.setEmulatedMedia", { features: [] });
			await b.wait(`getComputedStyle(document.querySelector('main')).backgroundImage.includes('data:image/jpeg')`);
			await b.click(toggle);
			await b.wait(`!${enabled}`);
			assert.equal(await b.evaluate(sheets), 0);
			assert.equal(await b.evaluate(`${image}.trim()`), "");
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);

test(
	"Workshop · a temporary image follows the conversation, but not a plugin replacement",
	{ skip: BROWSER_SKIP },
	async () => {
		const tuning = process.env.PRISM_TUNING;
		const page = await openPage(
			{
				plugins: [TEST_MODEL_PROVIDER, ...(tuning ? [await stage(tuning)] : [])],
				as: owner,
				viewport: DESKTOP,
				ownServer: "Replace only the disposable copy of Prism",
			},
			ctx,
		);
		const b = page.browser;
		try {
			const dest = join(page.server.userRoot, "prism");
			await cp(root, dest, { recursive: true });
			await page.server.apply(ctx);
			await openConversation(page, tuning ? "grouped" : "native");
			await b.click("[data-account]");
			await b.click('[data-me-section="prism"]');
			await b.wait(shown(launch));
			await b.click(launch);
			await select(b);
			await b.click('[data-photo-level="vivid"]');
			await b.click(raster);
			await b.wait(enabled);
			await b.click(workSection);
			await b.click("[data-prism-island-enable]");
			await b.click("[data-prism-clear]");
			await b.click("[data-me-close]");
			await b.wait(`!!document.querySelector('[data-prism-islands]')`);
			await b.settled("[data-message]");
			assert.ok(
				await b.evaluate(
					`getComputedStyle(document.querySelector('[data-message]')).getPropertyValue('--isle-sky').includes('data:image/jpeg')`,
				),
			);
			await shot(page, "workshop-live-fr");
			await b.click("[data-prism-focus]");
			await b.wait(shown('[data-prism-focus="on"]'));
			assert.ok(await b.evaluate(`${image}.includes('data:image/jpeg')`));
			await b.click("[data-prism-focus]");
			await b.wait(shown('[data-prism-focus="off"]'));
			assert.equal(await b.evaluate(sheets), 1);
			const file = join(dest, "src/workshop/messages.ts");
			const source = await readFile(file, "utf8");
			await writeFile(file, source.replace("Mes créations", "Mes créations v2"));
			await page.server.apply(ctx);
			await b.wait(`!!document.querySelector('[data-prism="tokyo"][data-icons]')`);
			assert.equal(await b.evaluate(sheets), 0);
			assert.ok(await b.evaluate(`!!document.querySelector('[data-prism-islands]')`));
			if (tuning) assert.ok(await b.evaluate(shown("[data-tuning-grouped]")));
			assert.match(await b.evaluate<string>(`document.querySelector('[data-message]').textContent`), /randonnées/);
			assert.deepEqual(b.errors, []);
			assert.deepEqual(page.server.errors, []);
		} finally {
			await page.close(ctx);
		}
	},
);
