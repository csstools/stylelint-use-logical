import { testRule } from 'stylelint-test-rule-node';

const plugins = ['./index.mjs'];
const ruleName = 'csstools/use-logical';

const propMessage = (physical, logical) => `Unexpected "${physical}" property. Use "${logical}". (${ruleName})`;
const valueMessage = (property, physical, logical) => `Unexpected "${physical}" value in "${property}" property. Use "${logical}". (${ruleName})`;

/* Warnings */

testRule({
	plugins,
	ruleName,
	config: 'always',
	accept: [
		{ code: 'body:dir(ltr) { top: 0; margin-left: 0; float: left }', description: 'direction rule' },
	],
	reject: [
		{ code: 'body { left: 0 }', message: propMessage('left', 'inset-inline-start') },
		{
			code: 'body { top: -4px; left: 0; }',
			warnings: [
				{ message: propMessage('top', 'inset-block-start') },
				{ message: propMessage('left', 'inset-inline-start') },
			],
		},
		{
			code: 'body { top: 0; left: 0 }',
			warnings: [
				{ message: propMessage('top', 'inset-block-start') },
				{ message: propMessage('left', 'inset-inline-start') },
			],
		},
		{
			code: 'body { border-left: 0; left: 0 }',
			warnings: [
				{ message: propMessage('left', 'inset-inline-start') },
				{ message: propMessage('border-left', 'border-inline-start') },
			],
		},
		{
			code: 'body { top: 0; margin-left: 0 }',
			warnings: [
				{ message: propMessage('top', 'inset-block-start') },
				{ message: propMessage('margin-left', 'margin-inline-start') },
			],
		},
		{
			code: 'body { padding-left: 0; margin-right: 0 }',
			warnings: [
				{ message: propMessage('margin-right', 'margin-inline-end') },
				{ message: propMessage('padding-left', 'padding-inline-start') },
			],
		},
		{ code: 'body { clear: left }', message: valueMessage('clear', 'left', 'inline-start') },
		{ code: 'body { float: left }', message: valueMessage('float', 'left', 'inline-start') },
		{ code: 'body { text-align: left }', message: valueMessage('text-align', 'left', 'start') },
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: 'left' }],
	accept: [
		{ code: 'body { left: 0 }', description: 'except left' },
	],
	reject: [
		{ code: 'body { top: -4px; left: 0; }', message: propMessage('top', 'inset-block-start') },
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: 'top' }],
	reject: [
		{ code: 'body { top: -4px; left: 0; }', message: propMessage('left', 'inset-inline-start') },
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: ['top', 'left'] }],
	accept: [
		{ code: 'body { top: -4px; left: 0; }', description: 'except top and left' },
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: ['margin-top'] }],
	reject: [
		{
			code: 'body { margin-top: 0.5rem; margin-bottom: 0.5rem; }',
			message: propMessage('margin-bottom', 'margin-block-end'),
		},
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: ['margin-top', 'margin-bottom'] }],
	accept: [
		{
			code: 'body { margin-top: 0.5rem; margin-bottom: 0.5rem; }',
			description: 'except margin block properties',
		},
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: ['top', /^margin/] }],
	accept: [
		{ code: 'body { top: 0; margin-left: 0 }', description: 'except top and margin properties' },
	],
});

/* Fixes */

testRule({
	plugins,
	ruleName,
	config: 'always',
	fix: true,
	accept: [
		{ code: 'body:dir(ltr) { text-align: left }', description: 'direction rule is not fixed' },
	],
	reject: [
		{
			code: 'body { left: 0 }',
			fixed: 'body { inset-inline-start: 0 }',
			message: propMessage('left', 'inset-inline-start'),
		},
		{
			code: 'body { left: 0; right: 0 }',
			fixed: 'body { inset-inline: 0 }',
			message: propMessage('left', 'inset-inline'),
		},
		{
			code: 'body { left: 0; right: 0 !important }',
			fixed: 'body { inset-inline-start: 0; inset-inline-end: 0 !important }',
			description: 'importance is kept when only one of the two declarations has it',
			warnings: [
				{ message: propMessage('left', 'inset-inline-start') },
				{ message: propMessage('right', 'inset-inline-end') },
			],
		},
		{
			code: 'body { left: 0 !important; right: 0 }',
			fixed: 'body { inset-inline-start: 0 !important; inset-inline-end: 0 }',
			description: 'a declaration is not made important by its neighbour',
			warnings: [
				{ message: propMessage('left', 'inset-inline-start') },
				{ message: propMessage('right', 'inset-inline-end') },
			],
		},
		{
			code: 'body { left: 0 !important; right: 0 !important }',
			fixed: 'body { inset-inline: 0 !important }',
			description: 'the shorthand keeps importance when both declarations have it',
			message: propMessage('left', 'inset-inline'),
		},
		{
			code: 'body { margin-left: 0; margin-right: 0 !important }',
			fixed: 'body { margin-inline-start: 0; margin-inline-end: 0 !important }',
			description: 'margin keeps importance as well',
			warnings: [
				{ message: propMessage('margin-left', 'margin-inline-start') },
				{ message: propMessage('margin-right', 'margin-inline-end') },
			],
		},
		{
			code: 'body { top: 0; right: 0; bottom: 0; left: 0 !important }',
			fixed: 'body { inset-block: 0; inset-inline-end: 0; inset-inline-start: 0 !important }',
			description: 'four properties with different importance are not merged into inset',
			warnings: [
				{ message: propMessage('top', 'inset-block') },
				{ message: propMessage('left', 'inset-inline-start') },
				{ message: propMessage('right', 'inset-inline-end') },
			],
		},
		{
			code: 'body { top: 0; right: 0; bottom: 0; left: 0 }',
			fixed: 'body { inset: 0 }',
			message: propMessage('top', 'inset'),
		},
		{
			code: 'body { margin-top: 0; margin-right: 0; margin-left: 0 }',
			fixed: 'body { margin-block-start: 0; margin-inline: 0 }',
			warnings: [
				{ message: propMessage('margin-right', 'margin-inline') },
				{ message: propMessage('margin-top', 'margin-block-start') },
			],
		},
		{
			code: 'body { margin-left: 0; }',
			fixed: 'body { margin-inline-start: 0; }',
			message: propMessage('margin-left', 'margin-inline-start'),
		},
		{
			code: 'body { clear: left }',
			fixed: 'body { clear: inline-start }',
			message: valueMessage('clear', 'left', 'inline-start'),
		},
		{
			code: 'body { float: right }',
			fixed: 'body { float: inline-end }',
			message: valueMessage('float', 'right', 'inline-end'),
		},
		{
			code: 'body { text-align: left }',
			fixed: 'body { text-align: start }',
			message: valueMessage('text-align', 'left', 'start'),
		},
		{
			code: 'body { width: 0; }',
			fixed: 'body { inline-size: 0; }',
			message: propMessage('width', 'inline-size'),
		},
		{
			code: 'body { min-width: 0; }',
			fixed: 'body { min-inline-size: 0; }',
			message: propMessage('min-width', 'min-inline-size'),
		},
		{
			code: 'body { max-width: 0; }',
			fixed: 'body { max-inline-size: 0; }',
			message: propMessage('max-width', 'max-inline-size'),
		},
		{
			code: 'body { height: 0; }',
			fixed: 'body { block-size: 0; }',
			message: propMessage('height', 'block-size'),
		},
		{
			code: 'body { min-height: 0; }',
			fixed: 'body { min-block-size: 0; }',
			message: propMessage('min-height', 'min-block-size'),
		},
		{
			code: 'body { max-height: 0; }',
			fixed: 'body { max-block-size: 0; }',
			message: propMessage('max-height', 'max-block-size'),
		},
		{
			code: 'body { border-left: 0; }',
			fixed: 'body { border-inline-start: 0; }',
			message: propMessage('border-left', 'border-inline-start'),
		},
		{
			code: 'body { border-right: 0; }',
			fixed: 'body { border-inline-end: 0; }',
			message: propMessage('border-right', 'border-inline-end'),
		},
		{
			code: 'body { border-top: 0; }',
			fixed: 'body { border-block-start: 0; }',
			message: propMessage('border-top', 'border-block-start'),
		},
		{
			code: 'body { border-bottom: 0; }',
			fixed: 'body { border-block-end: 0; }',
			message: propMessage('border-bottom', 'border-block-end'),
		},
		{
			code: 'body { border-left-color: 0; }',
			fixed: 'body { border-inline-start-color: 0; }',
			message: propMessage('border-left-color', 'border-inline-start-color'),
		},
		{
			code: 'body { border-right-color: 0; }',
			fixed: 'body { border-inline-end-color: 0; }',
			message: propMessage('border-right-color', 'border-inline-end-color'),
		},
		{
			code: 'body { border-top-color: 0; }',
			fixed: 'body { border-block-start-color: 0; }',
			message: propMessage('border-top-color', 'border-block-start-color'),
		},
		{
			code: 'body { border-bottom-color: 0; }',
			fixed: 'body { border-block-end-color: 0; }',
			message: propMessage('border-bottom-color', 'border-block-end-color'),
		},
		{
			code: 'body { border-left-style: 0; }',
			fixed: 'body { border-inline-start-style: 0; }',
			message: propMessage('border-left-style', 'border-inline-start-style'),
		},
		{
			code: 'body { border-right-style: 0; }',
			fixed: 'body { border-inline-end-style: 0; }',
			message: propMessage('border-right-style', 'border-inline-end-style'),
		},
		{
			code: 'body { border-top-style: 0; }',
			fixed: 'body { border-block-start-style: 0; }',
			message: propMessage('border-top-style', 'border-block-start-style'),
		},
		{
			code: 'body { border-bottom-style: 0; }',
			fixed: 'body { border-block-end-style: 0; }',
			message: propMessage('border-bottom-style', 'border-block-end-style'),
		},
		{
			code: 'body { border-left-width: 0; }',
			fixed: 'body { border-inline-start-width: 0; }',
			message: propMessage('border-left-width', 'border-inline-start-width'),
		},
		{
			code: 'body { border-right-width: 0; }',
			fixed: 'body { border-inline-end-width: 0; }',
			message: propMessage('border-right-width', 'border-inline-end-width'),
		},
		{
			code: 'body { border-top-width: 0; }',
			fixed: 'body { border-block-start-width: 0; }',
			message: propMessage('border-top-width', 'border-block-start-width'),
		},
		{
			code: 'body { border-bottom-width: 0; }',
			fixed: 'body { border-block-end-width: 0; }',
			message: propMessage('border-bottom-width', 'border-block-end-width'),
		},
		{
			code: 'body { border-top-left-radius: 0; }',
			fixed: 'body { border-start-start-radius: 0; }',
			message: propMessage('border-top-left-radius', 'border-start-start-radius'),
		},
		{
			code: 'body { border-top-right-radius: 0; }',
			fixed: 'body { border-start-end-radius: 0; }',
			message: propMessage('border-top-right-radius', 'border-start-end-radius'),
		},
		{
			code: 'body { border-bottom-left-radius: 0; }',
			fixed: 'body { border-end-start-radius: 0; }',
			message: propMessage('border-bottom-left-radius', 'border-end-start-radius'),
		},
		{
			code: 'body { border-bottom-right-radius: 0; }',
			fixed: 'body { border-end-end-radius: 0; }',
			message: propMessage('border-bottom-right-radius', 'border-end-end-radius'),
		},
	],
});

testRule({
	plugins,
	ruleName,
	config: ['always', { except: [/^float$/i] }],
	fix: true,
	reject: [
		{
			code: 'body { float: left; text-align: left }',
			fixed: 'body { float: left; text-align: start }',
			message: valueMessage('text-align', 'left', 'start'),
		},
	],
});
