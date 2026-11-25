/* 5by5 Refresh: navigation, disclosures and scroll reveal. No dependencies. */
(function () {
	'use strict';

	var header = document.querySelector('[data-header]');
	var menuBtn = document.querySelector('[data-menu-btn]');
	var desktop = window.matchMedia('(min-width: 64em)');

	/* ---------- Disclosures (Solutions submenu, search) ---------- */
	var toggles = Array.prototype.slice.call(document.querySelectorAll('.nav__toggle, [data-search-btn]'));

	function setOpen(btn, open) {
		btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		var li = btn.closest('.nav__item');
		if (li) li.classList.toggle('is-open', open);
		if (open && btn.hasAttribute('data-search-btn')) {
			var input = document.getElementById(btn.getAttribute('aria-controls')).querySelector('input');
			if (input) setTimeout(function () { input.focus(); }, 0);
		}
	}
	function closeAll(except) {
		toggles.forEach(function (b) {
			if (b !== except && b.getAttribute('aria-expanded') === 'true') setOpen(b, false);
		});
	}

	toggles.forEach(function (btn) {
		btn.addEventListener('click', function () {
			var open = btn.getAttribute('aria-expanded') !== 'true';
			// A mouse click right after hover-open keeps the menu open instead of closing it.
			if (btn.dataset.hover === '1') {
				open = true;
				btn.dataset.hover = '';
			}
			if (desktop.matches) closeAll(btn);
			setOpen(btn, open);
		});

		// Desktop pointer users: open the submenu on hover too.
		var li = btn.closest('.nav__item.has-sub');
		if (!li) return;
		var timer;
		li.addEventListener('pointerenter', function (e) {
			if (!desktop.matches || e.pointerType !== 'mouse') return;
			clearTimeout(timer);
			closeAll(btn);
			if (btn.getAttribute('aria-expanded') !== 'true') {
				btn.dataset.hover = '1';
				setOpen(btn, true);
			}
		});
		li.addEventListener('pointerleave', function (e) {
			if (!desktop.matches || e.pointerType !== 'mouse') return;
			timer = setTimeout(function () {
				btn.dataset.hover = '';
				setOpen(btn, false);
			}, 180);
		});
	});

	// Click outside closes desktop dropdowns.
	document.addEventListener('click', function (e) {
		if (!desktop.matches) return;
		if (!e.target.closest('.nav__item.has-sub, .nav__search')) closeAll();
	});

	// Keyboard: leaving a dropdown with Tab closes it (desktop).
	document.addEventListener('focusin', function (e) {
		if (!desktop.matches) return;
		toggles.forEach(function (b) {
			if (b.getAttribute('aria-expanded') !== 'true') return;
			var scope = b.closest('.nav__item, .nav__search');
			if (scope && !scope.contains(e.target)) setOpen(b, false);
		});
	});

	/* ---------- Mobile menu ---------- */
	function setMenu(open, restoreFocus) {
		if (!header || !menuBtn) return;
		header.classList.toggle('is-open', open);
		document.body.classList.toggle('nav-open', open);
		menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
		var label = menuBtn.querySelector('.menu-btn__label');
		label.textContent = open ? label.getAttribute('data-close-label') : label.getAttribute('data-open-label');
		if (!open && restoreFocus) menuBtn.focus();
	}
	if (menuBtn) {
		menuBtn.addEventListener('click', function () {
			setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
		});
		// Keep focus inside the open panel: Tab past the end wraps to the button.
		header.addEventListener('focusout', function (e) {
			if (desktop.matches || !header.classList.contains('is-open')) return;
			if (e.relatedTarget && !header.contains(e.relatedTarget)) menuBtn.focus();
		});
	}

	document.addEventListener('keydown', function (e) {
		if (e.key !== 'Escape') return;
		var open = toggles.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; });
		if (open.length && (desktop.matches || open[0].hasAttribute('data-search-btn'))) {
			open.forEach(function (b) { setOpen(b, false); });
			open[0].focus();
			return;
		}
		if (header && header.classList.contains('is-open')) setMenu(false, true);
	});

	var onChange = function () {
		closeAll();
		setMenu(false);
	};
	if (desktop.addEventListener) desktop.addEventListener('change', onChange);
	else desktop.addListener(onChange);

	/* ---------- "Show more" lists (testimonials on small screens) ---------- */
	document.querySelectorAll('[data-more-btn]').forEach(function (btn) {
		var list = document.getElementById(btn.getAttribute('aria-controls'));
		if (!list) return;
		btn.addEventListener('click', function () {
			var open = btn.getAttribute('aria-expanded') !== 'true';
			btn.setAttribute('aria-expanded', open ? 'true' : 'false');
			list.classList.toggle('is-expanded', open);
			btn.textContent = btn.getAttribute(open ? 'data-less-label' : 'data-more-label');
			if (open) {
				var first = list.querySelector('.is-extra');
				if (first) {
					first.setAttribute('tabindex', '-1');
					first.focus();
				}
			}
		});
	});

	/* ---------- Reveal on scroll ---------- */
	var reveal = document.querySelectorAll('[data-reveal]');
	var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (!reveal.length) return;
	if (calm || !('IntersectionObserver' in window)) {
		reveal.forEach(function (el) { el.classList.add('is-visible'); });
		return;
	}
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (entry) {
			if (entry.isIntersecting) {
				entry.target.classList.add('is-visible');
				io.unobserve(entry.target);
			}
		});
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
	reveal.forEach(function (el) { io.observe(el); });
})();
