/* -*- js-indent-level: 8 -*- */
/*
 * SPDX-License-Identifier: MPL-2.0
 *
 * OfisTab: the Office style title bar above the ribbon, with the Quick Access
 * Toolbar, the file name, the save state and search.
 */

/* global _ app */

// Own line icons: the ribbon icons are filled drawings that do not read on a coloured bar.
var ofisTabIcons = {
	save: 'M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7',
	undo: 'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2',
	redo: 'M15 7l5 5-5 5M20 12H9a5 5 0 0 0 0 10h2',
	present: 'M3 4h18M5 4v11h14V4M12 15v3M8 21l4-3 4 3M10 7l5 3-5 3z',
	search: 'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21',
};

var ofisTabIcon = function (name) {
	var ns = 'http://www.w3.org/2000/svg';
	var svg = document.createElementNS(ns, 'svg');
	svg.setAttribute('viewBox', '0 0 24 24');
	svg.setAttribute('aria-hidden', 'true');
	var path = document.createElementNS(ns, 'path');
	path.setAttribute('d', ofisTabIcons[name]);
	svg.appendChild(path);
	return svg;
};

window.OfisTab = {
	addTitleBar: function (map) {
		if (
			!window.ThisIsTheAndroidApp ||
			document.getElementById('ofistab-titlebar')
		)
			return;

		var nav = document.querySelector('.main-nav');
		if (!nav) return;

		var bar = document.createElement('div');
		bar.id = 'ofistab-titlebar';

		var button = function (parent, id, label, onClick) {
			var el = document.createElement('button');
			el.type = 'button';
			el.id = 'ofistab-' + id;
			el.className = 'ofistab-qat';
			el.title = label;
			el.setAttribute('aria-label', label);
			el.appendChild(ofisTabIcon(id));
			// keep the caret in the document
			el.addEventListener('mousedown', function (e) {
				e.preventDefault();
			});
			el.addEventListener('click', onClick);
			parent.appendChild(el);
			return el;
		};

		var uno = function (command) {
			return function () {
				map.sendUnoCommand(command);
			};
		};

		var left = document.createElement('div');
		left.className = 'ofistab-titlebar-side';
		button(left, 'save', _('Save') + ' (Ctrl+S)', uno('.uno:Save'));
		button(left, 'undo', _('Undo') + ' (Ctrl+Z)', uno('.uno:Undo'));
		button(left, 'redo', _('Redo') + ' (Ctrl+Y)', uno('.uno:Redo'));
		if (map.getDocType() === 'presentation') {
			button(left, 'present', _('Start Slide Show') + ' (F5)', function () {
				app.dispatcher.dispatch('presentation');
			});
		}

		var title = document.createElement('div');
		title.className = 'ofistab-titlebar-title';
		var name = document.createElement('span');
		name.id = 'ofistab-filename';
		var state = document.createElement('span');
		state.id = 'ofistab-savestate';
		title.appendChild(name);
		title.appendChild(state);

		var right = document.createElement('div');
		right.className = 'ofistab-titlebar-side ofistab-titlebar-end';
		button(
			right,
			'search',
			_('Search') + ' (Ctrl+F)',
			uno('.uno:SearchDialog'),
		);

		bar.appendChild(left);
		bar.appendChild(title);
		bar.appendChild(right);
		nav.parentNode.insertBefore(bar, nav);

		var showName = function () {
			var fromUrl = String(map.options.doc || '')
				.split('?')[0]
				.replace(/.*\//, '');
			try {
				fromUrl = decodeURIComponent(fromUrl);
			} catch (e) {
				// keep the encoded name
			}
			name.textContent = (map.wopi && map.wopi.BaseFileName) || fromUrl;
		};
		var showState = function (modified) {
			state.textContent =
				' · ' + (modified ? _('Unsaved changes') : _('Saved to this tablet'));
		};

		showName();
		showState(false);
		map.on('wopiprops docloaded', showName);
		map.on('commandstatechanged', function (e) {
			if (e.commandName === '.uno:ModifiedStatus')
				showState(e.state === 'true');
		});

		window.dispatchEvent(new Event('resize'));
	},
};
