<?php
/**
 * Contact and quote request forms.
 *
 * Both forms post back to their own page. Valid submissions are emailed to the
 * site's admin email address with wp_mail() and go nowhere else: no external
 * service. Spam protection: a nonce, a honeypot field and a per-visitor rate limit.
 * forms.js validates the same rules in the browser first; these checks are the
 * real gate (and work without JavaScript).
 *
 * @package FiveByFive_Live
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Choices for the quote form (labels are also the stored values). */
function fbl_quote_choices() {
	return array(
		'event_type' => array( 'Concert', 'Tour', 'Festival', 'Conference or convention', 'Telethon or fundraiser', 'Sports event', 'Audio installation', 'Something else' ),
		'days'       => array( '1 day', '2 days', '3 days', '4 to 7 days', 'More than a week' ),
		'audience'   => array( 'Under 100', '100 to 300', '300 to 1,000', 'Over 1,000', 'Mostly online' ),
		'services'   => array(
			'Live audio'             => 'Mixing, PA and monitors',
			'Webcast or live stream' => 'Online audience, virtual or hybrid',
			'Video production'       => 'Cameras and recorded video',
			'Live recording'         => 'Audio recording of the show',
			'Tour management'        => 'For touring acts',
			'Audio installation'     => 'Paging, PA or in-home speakers',
		),
	);
}

/**
 * Field rules per form: label, type, required, error message.
 *
 * @param string $form contact|quote.
 * @return array
 */
function fbl_form_fields( $form ) {
	$email = __( 'Enter an email address like name@example.com.', 'fivebyfive-live' );
	$phone = __( 'Enter a phone number using digits, like 306 555 0123.', 'fivebyfive-live' );
	if ( 'contact' === $form ) {
		return array(
			'name'    => array( 'Name', 'text', true, __( 'Enter your name.', 'fivebyfive-live' ) ),
			'email'   => array( 'Email', 'email', true, $email ),
			'phone'   => array( 'Phone', 'phone', false, $phone ),
			'message' => array( 'Message', 'textarea', true, __( 'Write a short message so we know how to help.', 'fivebyfive-live' ) ),
		);
	}
	return array(
		'event_type'   => array( 'Event type', 'choice', true, __( 'Choose the type of event.', 'fivebyfive-live' ) ),
		'event_name'   => array( 'Event name', 'text', false, '' ),
		'date'         => array( 'Date', 'date', true, __( "Choose the event date. It can't be in the past.", 'fivebyfive-live' ) ),
		'days'         => array( 'Days', 'choice', false, '' ),
		'venue'        => array( 'Venue', 'text', true, __( 'Enter the venue, or write "not booked yet".', 'fivebyfive-live' ) ),
		'city'         => array( 'City', 'text', true, __( 'Enter the city or town.', 'fivebyfive-live' ) ),
		'audience'     => array( 'Audience', 'choice', false, '' ),
		'services'     => array( 'Services', 'multi', true, __( 'Choose at least one service.', 'fivebyfive-live' ) ),
		'name'         => array( 'Name', 'text', true, __( 'Enter your name.', 'fivebyfive-live' ) ),
		'organization' => array( 'Organization', 'text', false, '' ),
		'email'        => array( 'Email', 'email', true, $email ),
		'phone'        => array( 'Phone', 'phone', false, $phone ),
		'message'      => array( 'Notes', 'textarea', false, '' ),
	);
}

/**
 * Current form state: values, errors.
 *
 * @param array|null $set New state.
 * @return array
 */
function fbl_form_state( $set = null ) {
	static $state = array(
		'values' => array(),
		'errors' => array(),
	);
	if ( null !== $set ) {
		$state = $set;
	}
	return $state;
}

/** Hashed per-visitor key for the rate limit (the IP is never stored). */
function fbl_form_rate_key() {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	return 'fbl_rl_' . substr( hash_hmac( 'sha256', $ip, wp_salt( 'nonce' ) ), 0, 20 );
}

add_action(
	'template_redirect',
	function () {
		if ( ! isset( $_SERVER['REQUEST_METHOD'] ) || 'POST' !== $_SERVER['REQUEST_METHOD'] || empty( $_POST['fbl_form'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			return;
		}
		$form = sanitize_key( wp_unslash( $_POST['fbl_form'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
		if ( ! in_array( $form, array( 'contact', 'quote' ), true ) || ! is_page() ) {
			return;
		}
		$back = get_permalink( get_queried_object_id() );

		// Honeypot: hidden from people, filled in by bots. Pretend it worked and send nothing.
		if ( ! empty( $_POST['website'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			wp_safe_redirect( add_query_arg( 'sent', 'ok', $back ) . '#form-result' );
			exit;
		}

		$errors = array();
		$nonce  = isset( $_POST['fbl_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['fbl_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'fbl_form_' . $form ) ) {
			$errors['form'] = __( 'This form has expired. Please check your details and send it again.', 'fivebyfive-live' );
		}

		// phpcs:disable WordPress.Security.NonceVerification.Missing -- verified above.
		// Fields are posted as fbl[...] so they never collide with WordPress query vars like "name".
		$input   = isset( $_POST['fbl'] ) && is_array( $_POST['fbl'] ) ? wp_unslash( $_POST['fbl'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		$choices = fbl_quote_choices();
		$values  = array();
		foreach ( fbl_form_fields( $form ) as $key => $rule ) {
			list( , $type, $required, $message ) = $rule;
			if ( 'multi' === $type ) {
				$raw            = isset( $input[ $key ] ) ? (array) $input[ $key ] : array();
				$values[ $key ] = array_values( array_intersect( array_map( 'sanitize_text_field', $raw ), array_keys( $choices[ $key ] ) ) );
				if ( $required && ! $values[ $key ] ) {
					$errors[ $key ] = $message;
				}
				continue;
			}
			$raw = isset( $input[ $key ] ) && is_string( $input[ $key ] ) ? $input[ $key ] : '';
			$val = 'textarea' === $type ? sanitize_textarea_field( $raw ) : sanitize_text_field( $raw );
			$val = trim( $val );
			if ( 'email' === $type ) {
				$val = sanitize_email( $val );
			}
			$values[ $key ] = $val;

			if ( '' === $val ) {
				if ( $required ) {
					$errors[ $key ] = $message;
				}
				continue;
			}
			if ( 'email' === $type && ! is_email( $val ) ) {
				$errors[ $key ] = $message;
			} elseif ( 'phone' === $type && ! preg_match( '/^[0-9 +().\-]{7,20}$/', $val ) ) {
				$errors[ $key ] = $message;
			} elseif ( 'date' === $type && ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $val ) || $val < wp_date( 'Y-m-d' ) ) ) {
				$errors[ $key ] = $message;
			} elseif ( 'choice' === $type && ! in_array( $val, $choices[ $key ], true ) ) {
				$errors[ $key ] = $message ? $message : __( 'Choose one of the options.', 'fivebyfive-live' );
			} elseif ( 'textarea' === $type && mb_strlen( $val ) > 2000 ) {
				$errors[ $key ] = __( 'Keep it under 2,000 characters.', 'fivebyfive-live' );
			}
		}
		// phpcs:enable

		$rate  = fbl_form_rate_key();
		$count = (int) get_transient( $rate );
		if ( ! $errors && $count >= 5 ) {
			$c              = fbl_contact();
			$errors['form'] = sprintf( /* translators: %s: email */ __( "You've sent several requests in a short time. Please wait a while, or email %s.", 'fivebyfive-live' ), $c['email'] );
		}

		if ( ! $errors ) {
			$rows = array();
			foreach ( fbl_form_fields( $form ) as $key => $rule ) {
				$val = $values[ $key ];
				if ( is_array( $val ) ) {
					$val = implode( ', ', $val );
				}
				if ( 'date' === $rule[1] && $val ) {
					$val = wp_date( 'l, F j, Y', strtotime( $val . ' 12:00:00' ) );
				}
				if ( '' !== (string) $val ) {
					$rows[] = array( $rule[0], $val );
				}
			}
			$subject = 'quote' === $form
				? sprintf( 'Quote request: %s, %s, from %s', $values['event_type'], $values['date'], $values['name'] )
				: sprintf( 'Message from %s via 5by5.live', $values['name'] );
			$body    = '';
			foreach ( $rows as $row ) {
				$body .= $row[0] . ': ' . $row[1] . "\n";
			}
			$body   .= "\n-- Sent from " . $back;
			$headers = array(
				'Content-Type: text/plain; charset=UTF-8',
				'Reply-To: ' . str_replace( array( "\r", "\n", '<', '>', '"', ',' ), '', $values['name'] ) . ' <' . $values['email'] . '>',
			);

			if ( wp_mail( get_option( 'admin_email' ), $subject, $body, $headers ) ) {
				set_transient( $rate, $count + 1, HOUR_IN_SECONDS );
				$token = wp_generate_password( 20, false );
				set_transient(
					'fbl_sent_' . $token,
					array(
						'form' => $form,
						'rows' => $rows,
					),
					15 * MINUTE_IN_SECONDS
				);
				wp_safe_redirect( add_query_arg( 'sent', $token, $back ) . '#form-result' );
				exit;
			}
			$c              = fbl_contact();
			$errors['form'] = sprintf( /* translators: 1: email, 2: phone */ __( "We couldn't send this just now. Please email %1\$s or call %2\$s.", 'fivebyfive-live' ), $c['email'], $c['phone'] );
		}

		fbl_form_state(
			array(
				'values' => $values,
				'errors' => $errors,
			)
		);
	}
);

/**
 * The confirmation for a completed submission on this page, if any.
 *
 * @param string $form contact|quote.
 * @return array|null { form, rows } or array( 'rows' => array() ) for the honeypot case.
 */
function fbl_form_sent( $form ) {
	if ( empty( $_GET['sent'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return null;
	}
	$token = sanitize_key( wp_unslash( $_GET['sent'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( 'ok' === $token ) {
		return array( 'rows' => array() );
	}
	$data = get_transient( 'fbl_sent_' . $token );
	return ( is_array( $data ) && $data['form'] === $form ) ? $data : null;
}

/**
 * Submitted value for a field (after a failed submission).
 *
 * @param string $key Field name.
 * @return string|array
 */
function fbl_fv( $key ) {
	$state = fbl_form_state();
	return isset( $state['values'][ $key ] ) ? $state['values'][ $key ] : '';
}

/**
 * Error for a field, or ''.
 *
 * @param string $key Field name.
 * @return string
 */
function fbl_fe( $key ) {
	$state = fbl_form_state();
	return isset( $state['errors'][ $key ] ) ? $state['errors'][ $key ] : '';
}

/**
 * aria attributes for a control: describedby (hint and error) and invalid.
 *
 * @param string $key  Field name.
 * @param string $id   Control id.
 * @param string $hint Hint element id.
 */
function fbl_fa( $key, $id, $hint = '' ) {
	$ids = array_filter( array( $hint, fbl_fe( $key ) ? $id . '-error' : '' ) );
	if ( $ids ) {
		echo ' aria-describedby="' . esc_attr( implode( ' ', $ids ) ) . '"';
	}
	if ( fbl_fe( $key ) ) {
		echo ' aria-invalid="true"';
	}
}

/**
 * Inline error paragraph for a field (when it has one).
 *
 * @param string $key Field name.
 * @param string $id  Control or fieldset id.
 */
function fbl_ferr( $key, $id ) {
	$msg = fbl_fe( $key );
	if ( $msg ) {
		echo '<p class="field-error" id="' . esc_attr( $id . '-error' ) . '">' . fbl_icon( 'alert' ) . esc_html( $msg ) . '</p>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}
}

/** "has-error" class when a field has an error. */
function fbl_fc( $key ) {
	return fbl_fe( $key ) ? ' has-error' : '';
}

/**
 * Error summary box (hidden until there are errors; forms.js fills it in the browser).
 *
 * @param array  $links   Field name => control id, in form order.
 * @param string $heading Heading tag.
 */
function fbl_error_summary( $links, $heading = 'h2' ) {
	$state  = fbl_form_state();
	$errors = $state['errors'];
	$id     = 'err-h-' . wp_unique_id();
	echo '<div class="error-summary"' . ( $errors ? '' : ' hidden' ) . ' tabindex="-1" role="group" aria-labelledby="' . esc_attr( $id ) . '">';
	echo '<' . esc_html( $heading ) . ' id="' . esc_attr( $id ) . '">' . esc_html__( 'Please fix the following', 'fivebyfive-live' ) . '</' . esc_html( $heading ) . '><ul>';
	if ( ! empty( $errors['form'] ) ) {
		echo '<li>' . esc_html( $errors['form'] ) . '</li>';
	}
	foreach ( $links as $key => $target ) {
		if ( ! empty( $errors[ $key ] ) ) {
			echo '<li><a href="#' . esc_attr( $target ) . '">' . esc_html( $errors[ $key ] ) . '</a></li>';
		}
	}
	echo '</ul></div>';
}

/**
 * Hidden fields: form id, nonce, honeypot.
 *
 * @param string $form contact|quote.
 */
function fbl_form_hidden( $form ) {
	echo '<input type="hidden" name="fbl_form" value="' . esc_attr( $form ) . '">';
	wp_nonce_field( 'fbl_form_' . $form, 'fbl_nonce', false );
	echo '<div class="hp" aria-hidden="true"><label for="' . esc_attr( $form ) . '-website">' . esc_html__( 'Leave this field empty', 'fivebyfive-live' ) . '</label><input type="text" id="' . esc_attr( $form ) . '-website" name="website" tabindex="-1" autocomplete="off"></div>';
}

/**
 * Confirmation panel after a successful submission.
 *
 * @param array  $sent    Data from fbl_form_sent().
 * @param string $heading Heading text.
 * @param string $intro   Intro text.
 * @param string $again   "Send another" label.
 */
function fbl_form_confirm( $sent, $heading, $intro, $again ) {
	$c = fbl_contact();
	echo '<div class="confirm" id="form-result">';
	echo fbl_meter(); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<h2 class="h3" tabindex="-1">' . esc_html( $heading ) . '</h2>';
	echo '<p>' . esc_html( $intro ) . '</p>';
	if ( $sent['rows'] ) {
		echo '<dl class="confirm-summary">';
		foreach ( $sent['rows'] as $row ) {
			$val = mb_strlen( $row[1] ) > 180 ? mb_substr( $row[1], 0, 180 ) . '…' : $row[1];
			echo '<dt>' . esc_html( $row[0] ) . '</dt><dd>' . esc_html( $val ) . '</dd>';
		}
		echo '</dl>';
	}
	echo '<p class="concept-note">' . esc_html( sprintf( /* translators: 1: phone, 2: email */ __( 'This is a concept site: submissions go only to this site\'s admin email address. To reach 5by5 today, call %1$s or email %2$s.', 'fivebyfive-live' ), $c['phone'], $c['email'] ) ) . '</p>';
	echo '<a class="btn btn-ghost" href="' . esc_url( get_permalink() ) . '">' . esc_html( $again ) . '</a>';
	echo '</div>';
}
