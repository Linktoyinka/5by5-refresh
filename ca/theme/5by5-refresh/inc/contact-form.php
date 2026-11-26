<?php
/**
 * Contact form: validation, spam checks and delivery to the admin email.
 *
 * The form posts back to the Contact page. Valid messages go to the site's
 * admin email address through wp_mail() and nowhere else. Spam protection is
 * a nonce, a honeypot field and a small per-visitor rate limit.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Options for "What can we help you with?" (as on 5by5.ca).
 *
 * @return string[]
 */
function fbf_contact_topics() {
	return array(
		__( 'Website', 'fivebyfive' ),
		__( 'Virtual or Hybrid Event', 'fivebyfive' ),
		__( 'Microsoft 365 Mail and Collaboration', 'fivebyfive' ),
		__( 'Network/IT', 'fivebyfive' ),
		__( 'None of the above', 'fivebyfive' ),
	);
}

/**
 * Form state for the current request: values, errors and status.
 *
 * @param array|null $set New state.
 * @return array
 */
function fbf_contact_state( $set = null ) {
	static $state = array(
		'values' => array(),
		'errors' => array(),
	);
	if ( null !== $set ) {
		$state = $set;
	}
	return $state;
}

/**
 * Rate-limit key for this visitor (hashed, never stored raw).
 *
 * @return string
 */
function fbf_contact_rate_key() {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	return 'fbf_cf_' . substr( hash_hmac( 'sha256', $ip, wp_salt( 'nonce' ) ), 0, 20 );
}

/** Handle a submission before the Contact page renders. */
add_action(
	'template_redirect',
	function () {
		if ( ! isset( $_SERVER['REQUEST_METHOD'] ) || 'POST' !== $_SERVER['REQUEST_METHOD'] || empty( $_POST['fbf_contact'] ) ) {
			return;
		}

		$back = get_permalink( get_queried_object_id() );

		// Honeypot: people never see this field, bots fill it. Pretend all went well.
		if ( ! empty( $_POST['fbf_company_url'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
			wp_safe_redirect( add_query_arg( 'sent', '1', $back ) . '#contact-status' );
			exit;
		}

		$errors = array();
		$nonce  = isset( $_POST['fbf_contact_nonce'] ) ? sanitize_text_field( wp_unslash( $_POST['fbf_contact_nonce'] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, 'fbf_contact' ) ) {
			$errors['form'] = __( 'This form has expired. Please check your details and send it again.', 'fivebyfive' );
		}

		// phpcs:disable WordPress.Security.NonceVerification.Missing -- verified above.
		$values = array(
			'first_name' => isset( $_POST['first_name'] ) ? sanitize_text_field( wp_unslash( $_POST['first_name'] ) ) : '',
			'last_name'  => isset( $_POST['last_name'] ) ? sanitize_text_field( wp_unslash( $_POST['last_name'] ) ) : '',
			'email'      => isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '',
			'phone'      => isset( $_POST['phone'] ) ? sanitize_text_field( wp_unslash( $_POST['phone'] ) ) : '',
			'topic'      => isset( $_POST['topic'] ) ? sanitize_text_field( wp_unslash( $_POST['topic'] ) ) : '',
			'message'    => isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '',
		);
		// phpcs:enable

		if ( '' === $values['first_name'] ) {
			$errors['first_name'] = __( 'Enter your first name.', 'fivebyfive' );
		}
		if ( '' === $values['last_name'] ) {
			$errors['last_name'] = __( 'Enter your last name.', 'fivebyfive' );
		}
		if ( '' === $values['email'] ) {
			$errors['email'] = __( 'Enter your email address.', 'fivebyfive' );
		} elseif ( ! is_email( $values['email'] ) ) {
			$errors['email'] = __( 'Enter an email address like name@example.com.', 'fivebyfive' );
		}
		if ( '' !== $values['phone'] && ! preg_match( '/^[0-9+().\-\s]{7,24}$/', $values['phone'] ) ) {
			$errors['phone'] = __( 'Enter a phone number using digits, spaces and + ( ) - only.', 'fivebyfive' );
		}
		if ( ! in_array( $values['topic'], fbf_contact_topics(), true ) ) {
			$errors['topic'] = __( 'Choose what we can help you with.', 'fivebyfive' );
		}
		if ( strlen( $values['message'] ) > 5000 ) {
			$errors['message'] = __( 'Keep your message under 5,000 characters.', 'fivebyfive' );
		}

		$key   = fbf_contact_rate_key();
		$count = (int) get_transient( $key );
		if ( ! $errors && $count >= 5 ) {
			$errors['form'] = __( 'You’ve sent several messages in a short time. Please wait a while, or email web@5by5.ca.', 'fivebyfive' );
		}

		if ( ! $errors ) {
			$name    = trim( $values['first_name'] . ' ' . $values['last_name'] );
			$subject = sprintf( /* translators: 1: topic, 2: name. */ __( 'New enquiry: %1$s, from %2$s', 'fivebyfive' ), $values['topic'], $name );
			$lines   = array(
				__( 'Name', 'fivebyfive' ) . ': ' . $name,
				__( 'Email', 'fivebyfive' ) . ': ' . $values['email'],
				__( 'Phone', 'fivebyfive' ) . ': ' . ( $values['phone'] ? $values['phone'] : '-' ),
				__( 'Topic', 'fivebyfive' ) . ': ' . $values['topic'],
				'',
				$values['message'] ? $values['message'] : __( '(No message)', 'fivebyfive' ),
				'',
				'-- ' . __( 'Sent from the contact form at', 'fivebyfive' ) . ' ' . $back,
			);
			$headers = array(
				'Content-Type: text/plain; charset=UTF-8',
				'Reply-To: ' . str_replace( array( "\r", "\n", '<', '>', '"' ), '', $name ) . ' <' . $values['email'] . '>',
			);

			if ( wp_mail( get_option( 'admin_email' ), $subject, implode( "\n", $lines ), $headers ) ) {
				set_transient( $key, $count + 1, HOUR_IN_SECONDS );
				wp_safe_redirect( add_query_arg( 'sent', '1', $back ) . '#contact-status' );
				exit;
			}
			$errors['form'] = sprintf( /* translators: 1: email, 2: phone. */ __( 'We couldn’t send your message just now. Please email %1$s or call %2$s.', 'fivebyfive' ), FBF_EMAIL, FBF_PHONE );
		}

		fbf_contact_state(
			array(
				'values' => $values,
				'errors' => $errors,
			)
		);
	}
);
