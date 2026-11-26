<?php
/**
 * Template Name: Contact
 *
 * Contact page: the project form (sent to the admin email by
 * inc/contact-form.php) and the other ways to reach 5by5.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$fbf_state  = fbf_contact_state();
$fbf_values = wp_parse_args(
	$fbf_state['values'],
	array(
		'first_name' => '',
		'last_name'  => '',
		'email'      => '',
		'phone'      => '',
		'topic'      => '',
		'message'    => '',
	)
);
$fbf_errors     = $fbf_state['errors'];
$fbf_sent       = isset( $_GET['sent'] ) && '1' === $_GET['sent'] && ! $fbf_errors; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
$fbf_only_form  = isset( $fbf_errors['form'] ) && 1 === count( $fbf_errors );
$fbf_field_errs = array_diff_key( $fbf_errors, array( 'form' => true ) );

/**
 * Attributes tying a field to its hint and error message.
 *
 * @param string $name   Field name.
 * @param array  $errors Errors.
 * @param string $extra  Other described-by ids.
 * @return string
 */
$fbf_err_attr = function ( $name, $errors, $extra = '' ) {
	$ids = trim( $extra . ( isset( $errors[ $name ] ) ? ' cf-' . $name . '-error' : '' ) );
	$out = $ids ? ' aria-describedby="' . esc_attr( $ids ) . '"' : '';
	return $out . ( isset( $errors[ $name ] ) ? ' aria-invalid="true"' : '' );
};

/**
 * Inline error message for a field.
 *
 * @param string $name   Field name.
 * @param array  $errors Errors.
 */
$fbf_err_msg = function ( $name, $errors ) {
	if ( isset( $errors[ $name ] ) ) {
		printf( '<p class="field__error" id="cf-%1$s-error">%2$s</p>', esc_attr( $name ), esc_html( $errors[ $name ] ) );
	}
};

while ( have_posts() ) :
	the_post();
	get_template_part( 'template-parts/page-hero' );
	?>
<div class="section contact">
	<div class="wrap contact__inner">
		<section class="contact__form-wrap" aria-labelledby="form-title">
			<?php if ( '' !== trim( get_the_content() ) ) : ?>
				<div class="contact__lead"><?php the_content(); ?></div>
			<?php endif; ?>
			<h2 class="contact__title" id="form-title"><?php esc_html_e( 'Tell us about your project', 'fivebyfive' ); ?></h2>

			<?php if ( $fbf_sent ) : ?>
			<div class="form-status" id="contact-status" role="status" tabindex="-1" data-focus-on-load>
				<p class="form-status__title"><?php esc_html_e( 'Thanks, your message is on its way.', 'fivebyfive' ); ?></p>
				<p><?php esc_html_e( 'It went straight to our team by email, and someone will be in touch soon. If it’s urgent, call us at', 'fivebyfive' ); ?> <a href="tel:<?php echo esc_attr( FBF_PHONE_TEL ); ?>"><?php echo esc_html( FBF_PHONE ); ?></a>.</p>
			</div>
			<?php endif; ?>

			<form class="cform" id="contact-form" method="post" action="<?php echo esc_url( get_permalink() ); ?>#contact-form" novalidate data-cform>
				<div class="form-errors" id="form-errors" tabindex="-1" <?php echo $fbf_errors ? 'data-focus-on-load' : 'hidden'; ?> data-cform-summary>
					<?php if ( $fbf_errors ) : ?>
					<p class="form-errors__title"><?php echo esc_html( $fbf_only_form ? $fbf_errors['form'] : __( 'Please fix the following:', 'fivebyfive' ) ); ?></p>
						<?php if ( ! $fbf_only_form ) : ?>
					<ul>
							<?php if ( isset( $fbf_errors['form'] ) ) : ?>
						<li><?php echo esc_html( $fbf_errors['form'] ); ?></li>
							<?php endif; ?>
							<?php foreach ( $fbf_field_errs as $fbf_field => $fbf_msg ) : ?>
						<li><a href="#cf-<?php echo esc_attr( 'topic' === $fbf_field ? 'topic-0' : $fbf_field ); ?>"><?php echo esc_html( $fbf_msg ); ?></a></li>
							<?php endforeach; ?>
					</ul>
						<?php endif; ?>
					<?php endif; ?>
				</div>

				<p class="cform__note"><?php esc_html_e( 'Fields marked “required” must be filled in.', 'fivebyfive' ); ?></p>

				<div class="cform__row">
					<div class="field">
						<label for="cf-first_name"><?php esc_html_e( 'First name', 'fivebyfive' ); ?> <span class="field__req"><?php esc_html_e( 'required', 'fivebyfive' ); ?></span></label>
						<?php $fbf_err_msg( 'first_name', $fbf_errors ); ?>
						<input id="cf-first_name" name="first_name" type="text" autocomplete="given-name" required maxlength="80" value="<?php echo esc_attr( $fbf_values['first_name'] ); ?>"<?php echo $fbf_err_attr( 'first_name', $fbf_errors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-error="<?php esc_attr_e( 'Enter your first name.', 'fivebyfive' ); ?>">
					</div>
					<div class="field">
						<label for="cf-last_name"><?php esc_html_e( 'Last name', 'fivebyfive' ); ?> <span class="field__req"><?php esc_html_e( 'required', 'fivebyfive' ); ?></span></label>
						<?php $fbf_err_msg( 'last_name', $fbf_errors ); ?>
						<input id="cf-last_name" name="last_name" type="text" autocomplete="family-name" required maxlength="80" value="<?php echo esc_attr( $fbf_values['last_name'] ); ?>"<?php echo $fbf_err_attr( 'last_name', $fbf_errors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-error="<?php esc_attr_e( 'Enter your last name.', 'fivebyfive' ); ?>">
					</div>
				</div>

				<div class="cform__row">
					<div class="field">
						<label for="cf-email"><?php esc_html_e( 'Email', 'fivebyfive' ); ?> <span class="field__req"><?php esc_html_e( 'required', 'fivebyfive' ); ?></span></label>
						<?php $fbf_err_msg( 'email', $fbf_errors ); ?>
						<input id="cf-email" name="email" type="email" autocomplete="email" required maxlength="160" value="<?php echo esc_attr( $fbf_values['email'] ); ?>"<?php echo $fbf_err_attr( 'email', $fbf_errors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-error="<?php esc_attr_e( 'Enter an email address like name@example.com.', 'fivebyfive' ); ?>">
					</div>
					<div class="field">
						<label for="cf-phone"><?php esc_html_e( 'Phone', 'fivebyfive' ); ?> <span class="field__opt"><?php esc_html_e( 'optional', 'fivebyfive' ); ?></span></label>
						<?php $fbf_err_msg( 'phone', $fbf_errors ); ?>
						<input id="cf-phone" name="phone" type="tel" autocomplete="tel" maxlength="24" value="<?php echo esc_attr( $fbf_values['phone'] ); ?>"<?php echo $fbf_err_attr( 'phone', $fbf_errors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-error="<?php esc_attr_e( 'Enter a phone number using digits, spaces and + ( ) - only.', 'fivebyfive' ); ?>">
					</div>
				</div>

				<fieldset class="field field--choices" id="cf-topic"<?php echo $fbf_err_attr( 'topic', $fbf_errors ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> data-required-group data-error="<?php esc_attr_e( 'Choose what we can help you with.', 'fivebyfive' ); ?>">
					<legend><?php esc_html_e( 'What can we help you with?', 'fivebyfive' ); ?> <span class="field__req"><?php esc_html_e( 'required', 'fivebyfive' ); ?></span></legend>
					<?php $fbf_err_msg( 'topic', $fbf_errors ); ?>
					<div class="choices">
						<?php foreach ( fbf_contact_topics() as $fbf_i => $fbf_topic ) : ?>
						<label class="choice" for="cf-topic-<?php echo (int) $fbf_i; ?>">
							<input type="radio" id="cf-topic-<?php echo (int) $fbf_i; ?>" name="topic" value="<?php echo esc_attr( $fbf_topic ); ?>" <?php checked( $fbf_values['topic'], $fbf_topic ); ?>>
							<span><?php echo esc_html( $fbf_topic ); ?></span>
						</label>
						<?php endforeach; ?>
					</div>
				</fieldset>

				<div class="field">
					<label for="cf-message"><?php esc_html_e( 'Tell us more about your project', 'fivebyfive' ); ?> <span class="field__opt"><?php esc_html_e( 'optional', 'fivebyfive' ); ?></span></label>
					<p class="field__hint" id="cf-message-hint"><?php esc_html_e( 'Goals, timing, budget: anything that helps us prepare.', 'fivebyfive' ); ?></p>
					<?php $fbf_err_msg( 'message', $fbf_errors ); ?>
					<textarea id="cf-message" name="message" rows="6" maxlength="5000"<?php echo $fbf_err_attr( 'message', $fbf_errors, 'cf-message-hint' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>><?php echo esc_textarea( $fbf_values['message'] ); ?></textarea>
				</div>

				<div class="cform__hp" aria-hidden="true">
					<label for="cf-company_url"><?php esc_html_e( 'Leave this field empty', 'fivebyfive' ); ?></label>
					<input id="cf-company_url" name="fbf_company_url" type="text" tabindex="-1" autocomplete="off" value="">
				</div>

				<?php wp_nonce_field( 'fbf_contact', 'fbf_contact_nonce' ); ?>
				<input type="hidden" name="fbf_contact" value="1">

				<div class="cform__submit">
					<button class="btn btn--ink btn--lg" type="submit">
						<?php esc_html_e( 'Send message', 'fivebyfive' ); ?>
						<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</button>
					<p class="cform__privacy"><?php esc_html_e( 'Your message goes straight to our team by email.', 'fivebyfive' ); ?> <a href="<?php echo esc_url( home_url( '/privacy-policy/' ) ); ?>"><?php esc_html_e( 'How we handle your information', 'fivebyfive' ); ?></a></p>
				</div>
			</form>
		</section>

		<aside class="contact__aside" aria-labelledby="other-ways-title">
			<h2 class="contact__title" id="other-ways-title"><?php esc_html_e( 'Other ways to get in touch', 'fivebyfive' ); ?></h2>
			<ul class="reach" role="list">
				<li>
					<a class="reach__link" href="tel:<?php echo esc_attr( FBF_PHONE_TEL ); ?>">
						<?php echo fbf_icon( 'phone' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span class="reach__label"><?php esc_html_e( 'Call', 'fivebyfive' ); ?></span>
						<span class="reach__value"><?php echo esc_html( FBF_PHONE ); ?></span>
					</a>
				</li>
				<li>
					<a class="reach__link" href="mailto:<?php echo esc_attr( FBF_EMAIL ); ?>">
						<?php echo fbf_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span class="reach__label"><?php esc_html_e( 'Email', 'fivebyfive' ); ?></span>
						<span class="reach__value"><?php echo esc_html( FBF_EMAIL ); ?></span>
					</a>
				</li>
				<li>
					<a class="reach__link" href="<?php echo esc_url( FBF_BOOKING_URL ); ?>">
						<?php echo fbf_icon( 'calendar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span class="reach__label"><?php esc_html_e( 'Book a call', 'fivebyfive' ); ?></span>
						<span class="reach__value"><?php esc_html_e( 'Pick a time in our booking calendar', 'fivebyfive' ); ?></span>
					</a>
				</li>
				<li>
					<?php fbf_address_link( 'reach__link', __( 'Visit', 'fivebyfive' ) ); ?>
				</li>
			</ul>
		</aside>
	</div>
</div>
	<?php
endwhile;

get_footer();
