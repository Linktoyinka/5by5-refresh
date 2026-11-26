<?php
/**
 * Plugin Name: 5by5 Live Playground mail log
 * Description: Playground only. WordPress Playground cannot send email, so wp_mail() is
 * written to wp-content/fbl-mail.log instead. Never install this on the real site.
 *
 * @package FiveByFive_Live
 */

add_filter(
	'pre_wp_mail',
	function ( $short_circuit, $atts ) {
		$entry = sprintf(
			"[%s]\nTo: %s\nSubject: %s\nHeaders: %s\n\n%s\n\n",
			gmdate( 'c' ),
			implode( ', ', (array) $atts['to'] ),
			$atts['subject'],
			implode( ' | ', (array) $atts['headers'] ),
			$atts['message']
		);
		file_put_contents( WP_CONTENT_DIR . '/fbl-mail.log', $entry, FILE_APPEND ); // phpcs:ignore
		return true;
	},
	10,
	2
);
