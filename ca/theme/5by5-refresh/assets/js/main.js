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

	/* ---------- Contact form: client-side checks that mirror the server ---------- */
	var focusMe = document.querySelector('[data-focus-on-load]');
	if (focusMe) focusMe.focus();

	var cform = document.querySelector('[data-cform]');
	if (cform) {
		var summary = cform.querySelector('[data-cform-summary]');
		var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
		var phoneRe = /^[0-9+().\-\s]{7,24}$/;

		var setError = function (field, label, msg) {
			var id = field.id + '-error';
			var old = document.getElementById(id);
			if (old) old.remove();
			var ids = (field.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x && x !== id; });
			if (msg) {
				var p = document.createElement('p');
				p.className = 'field__error';
				p.id = id;
				p.textContent = msg;
				label.insertAdjacentElement('afterend', p);
				ids.push(id);
				field.setAttribute('aria-invalid', 'true');
			} else {
				field.removeAttribute('aria-invalid');
			}
			if (ids.length) field.setAttribute('aria-describedby', ids.join(' '));
			else field.removeAttribute('aria-describedby');
		};

		cform.addEventListener('submit', function (e) {
			var errors = [];
			cform.querySelectorAll('input[type="text"]:not([tabindex="-1"]), input[type="email"], input[type="tel"]').forEach(function (input) {
				var v = input.value.trim();
				var msg = '';
				if (input.required && !v) msg = input.getAttribute('data-error');
				else if (input.type === 'email' && v && !emailRe.test(v)) msg = input.getAttribute('data-error');
				else if (input.type === 'tel' && v && !phoneRe.test(v)) msg = input.getAttribute('data-error');
				setError(input, cform.querySelector('label[for="' + input.id + '"]'), msg);
				if (msg) errors.push({ id: input.id, msg: msg });
			});
			cform.querySelectorAll('[data-required-group]').forEach(function (group) {
				var msg = group.querySelector('input:checked') ? '' : group.getAttribute('data-error');
				setError(group, group.querySelector('legend'), msg);
				if (msg) errors.push({ id: group.querySelector('input').id, msg: msg });
			});
			if (!errors.length) return;

			e.preventDefault();
			summary.innerHTML = '';
			var title = document.createElement('p');
			title.className = 'form-errors__title';
			title.textContent = 'Please fix the following:';
			var ul = document.createElement('ul');
			errors.forEach(function (err) {
				var li = document.createElement('li');
				var a = document.createElement('a');
				a.href = '#' + err.id;
				a.textContent = err.msg;
				a.addEventListener('click', function (ev) {
					ev.preventDefault();
					document.getElementById(err.id).focus();
				});
				li.appendChild(a);
				ul.appendChild(li);
			});
			summary.appendChild(title);
			summary.appendChild(ul);
			summary.hidden = false;
			summary.focus();
		});
	}

	/* ---------- Testimonial slider: scroll-snap row + buttons, counter, arrow keys ---------- */
	document.querySelectorAll('[data-qslider]').forEach(function (root) {
		var track = root.querySelector('[data-qslider-track]');
		var slides = Array.prototype.slice.call(track.children);
		var prev = root.querySelector('[data-qslider-prev]');
		var next = root.querySelector('[data-qslider-next]');
		var count = root.querySelector('[data-qslider-count]');
		var still = window.matchMedia('(prefers-reduced-motion: reduce)');
		var timer;

		var step = function () {
			var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
			return slides[0].getBoundingClientRect().width + gap;
		};
		var update = function () {
			var box = track.getBoundingClientRect();
			if (!box.width) return;
			var shown = slides.filter(function (s) {
				var r = s.getBoundingClientRect();
				return r.left >= box.left - 4 && r.right <= box.right + 4;
			});
			if (!shown.length) return;
			var first = slides.indexOf(shown[0]) + 1;
			var last = slides.indexOf(shown[shown.length - 1]) + 1;
			count.textContent = (first === last ? first : first + '–' + last) + ' / ' + slides.length;
			prev.setAttribute('aria-disabled', first === 1 ? 'true' : 'false');
			next.setAttribute('aria-disabled', last === slides.length ? 'true' : 'false');
			slides.forEach(function (s) {
				var off = shown.indexOf(s) < 0;
				s.setAttribute('aria-hidden', off ? 'true' : 'false');
				s.inert = off;
			});
		};
		var go = function (dir) {
			track.scrollBy({ left: dir * step(), behavior: still.matches ? 'auto' : 'smooth' });
		};

		prev.addEventListener('click', function () { if (prev.getAttribute('aria-disabled') !== 'true') go(-1); });
		next.addEventListener('click', function () { if (next.getAttribute('aria-disabled') !== 'true') go(1); });
		track.addEventListener('keydown', function (e) {
			if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
				e.preventDefault();
				go(e.key === 'ArrowRight' ? 1 : -1);
			}
		});
		track.addEventListener('scroll', function () {
			clearTimeout(timer);
			timer = setTimeout(update, 90);
		}, { passive: true });
		window.addEventListener('resize', update);
		// The section may not be laid out until it nears the viewport.
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (entries) {
				if (entries[0].isIntersecting) update();
			}).observe(root);
		}

		root.classList.add('is-ready');
		root.querySelector('[data-qslider-controls]').classList.remove('is-pending');
		update();
	});

	/* ---------- Clamped testimonial cards: "Read full quote" in a dialog ---------- */
	var cards = Array.prototype.slice.call(document.querySelectorAll('.quote--card'));
	if (cards.length && window.HTMLDialogElement) {
		var dialog, opener;
		var check = function (card) {
			var p = card.querySelector('.quote__text p');
			var btn = card.querySelector('[data-quote-open]');
			if (!p.clientHeight) return;
			var clamped = p.scrollHeight > p.clientHeight + 2;
			btn.classList.toggle('is-pending', !clamped);
			btn.setAttribute('tabindex', clamped ? '0' : '-1');
			btn.setAttribute('aria-hidden', clamped ? 'false' : 'true');
		};
		var checkAll = function () { cards.forEach(check); };
		var open = function (card, btn) {
			if (!dialog) {
				dialog = document.createElement('dialog');
				dialog.className = 'qdialog';
				dialog.addEventListener('close', function () { if (opener) opener.focus(); });
				dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
				document.body.appendChild(dialog);
			}
			var copy = card.cloneNode(true);
			copy.className = 'quote quote--dialog';
			copy.querySelector('[data-quote-open]').remove();
			var name = card.querySelector('.quote__name');
			dialog.setAttribute('aria-label', (btn.textContent || '').replace(/\s+/g, ' ').trim());
			dialog.innerHTML = '<button class="qdialog__close" type="button"><svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="screen-reader-text">Close</span></button>';
			dialog.appendChild(copy);
			dialog.querySelector('.qdialog__close').addEventListener('click', function () { dialog.close(); });
			opener = btn;
			dialog.showModal();
			if (name) dialog.querySelector('.qdialog__close').focus();
		};
		cards.forEach(function (card) {
			var btn = card.querySelector('[data-quote-open]');
			btn.addEventListener('click', function () { open(card, btn); });
		});
		if ('IntersectionObserver' in window) {
			var seen = new IntersectionObserver(function (entries) {
				entries.forEach(function (en) { if (en.isIntersecting) check(en.target); });
			});
			cards.forEach(function (c) { seen.observe(c); });
		}
		window.addEventListener('resize', checkAll);
		checkAll();
	} else {
		/* No <dialog> support: show the full text instead of a clamp. */
		cards.forEach(function (c) { c.classList.add('is-full'); });
	}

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
