import { ready } from "./frame.ts";

// Only this empty, opaque document may frame web pages. It takes no input
// from the request. The embedding Pi page replies once over a private port.
export function preview(nonce: string, framer?: string) {
	const policy = [
		"default-src 'none'",
		`script-src 'nonce-${nonce}'`,
		`style-src 'nonce-${nonce}'`,
		"frame-src https: http:",
		"base-uri 'none'",
		"form-action 'none'",
		"sandbox allow-scripts allow-forms",
		`frame-ancestors 'self'${framer ? ` ${framer}` : ""}`,
	].join("; ");
	return {
		kind: "html" as const,
		headers: {
			"Content-Security-Policy": policy,
			"Referrer-Policy": "no-referrer",
			...(framer ? {} : { "X-Frame-Options": "SAMEORIGIN" }),
		},
		body: `<!doctype html><meta charset="utf-8">
<style nonce="${nonce}">body{margin:0}iframe{display:block;width:100%;height:100vh;border:0}</style>
<body><script nonce="${nonce}">
if (parent !== window) {
	const channel = new MessageChannel();
	channel.port1.onmessage = ({ data }) => {
		channel.port1.close();
		const url = new URL(data.href);
		if (!['https:', 'http:'].includes(url.protocol) || url.origin === location.origin || url.username || url.password) return;
		const frame = document.createElement('iframe');
		frame.title = data.title;
		frame.referrerPolicy = 'no-referrer';
		frame.sandbox = 'allow-scripts allow-forms';
		frame.src = url.href;
		document.body.append(frame);
	};
	parent.postMessage('${ready}', location.origin, [channel.port2]);
}
</script>`,
	};
}
