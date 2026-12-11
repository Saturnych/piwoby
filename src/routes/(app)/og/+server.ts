// used the following as a reference: https://geoffrich.net/posts/svelte-social-image/
import satori from 'satori';
import { html as toReactNode } from 'satori-html';
import { Resvg } from '@resvg/resvg-js';
import { render } from 'svelte/server';
import Saira from '$lib/fonts/Saira-ExtraBold.ttf';
import OpenSans from '$lib/fonts/OpenSans-ExtraBold.ttf';
import OGTemplate from '$lib/components/OGTemplate.svelte';
import { openGraph } from '$lib/config';

const width = openGraph.width;
const height = openGraph.height;

/** @type {import('./$types').RequestHandler} */
export const GET = async ({ url }) => {
	const text = url?.searchParams.get('text') ?? undefined;
	const result = render(OGTemplate, { props: { text } });
	const element = toReactNode(result.html);
	// const element = toReactNode(`${result.html}<style>${result.css.code}</style>`);

	const saira = Buffer.from(Saira);
	const openSans = Buffer.from(OpenSans);
	const svg = await satori(element, {
		fonts: [
			{ name: 'Saira', data: saira, weight: 800, style: 'normal' },
			{ name: 'Open Sans', data: openSans, weight: 400, style: 'normal' },
			{ name: 'Open Sans', data: openSans, weight: 800, style: 'normal' }
		],
		height,
		width
	});

	const resvg = new Resvg(svg, {
		fitTo: {
			mode: 'width',
			value: width
		}
	});

	const image = resvg.render();

	return new Response(image.asPng(), {
		headers: {
			'content-type': 'image/png'
		}
	});
};
