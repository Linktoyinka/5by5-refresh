<?php
/**
 * Plugin Name: 5by5 Playground mail capture
 * Description: Playground has no mail server, so outgoing mail is kept here instead of being sent. View it under Tools > Captured mail. Installed by the Playground seed only; the theme does not need it.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Keep each message (newest first, last 20) and report it as sent. */
add_filter(
	'pre_wp_mail',
	function ( $return, $atts ) {
		$log = get_option( 'fbf_mail_log', array() );
		array_unshift(
			$log,
			array(
				'time'    => current_time( 'mysql' ),
				'to'      => is_array( $atts['to'] ) ? implode( ', ', $atts['to'] ) : $atts['to'],
				'subject' => $atts['subject'],
				'headers' => is_array( $atts['headers'] ) ? implode( "\n", $atts['headers'] ) : (string) $atts['headers'],
				'message' => $atts['message'],
			)
		);
		update_option( 'fbf_mail_log', array_slice( $log, 0, 20 ), false );
		return true;
	},
	10,
	2
);

add_action(
	'admin_menu',
	function () {
		add_management_page(
			'Captured mail',
			'Captured mail',
			'manage_options',
			'fbf-mail',
			function () {
				echo '<div class="wrap"><h1>Captured mail</h1><p>Messages the site tried to send. In Playground nothing leaves this page.</p>';
				$log = get_option( 'fbf_mail_log', array() );
				if ( ! $log ) {
					echo '<p>No messages yet.</p>';
				}
				foreach ( $log as $mail ) {
					printf(
						'<div class="card" style="max-width:none"><h2>%1$s</h2><p><strong>To:</strong> %2$s<br><strong>Time:</strong> %3$s</p><pre style="white-space:pre-wrap">%4$s</pre><pre style="white-space:pre-wrap">%5$s</pre></div>',
						esc_html( $mail['subject'] ),
						esc_html( $mail['to'] ),
						esc_html( $mail['time'] ),
						esc_html( $mail['headers'] ),
						esc_html( $mail['message'] )
					);
				}
				echo '</div>';
			}
		);
	}
);
