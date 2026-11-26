<?php
/**
 * Template Name: Contact
 *
 * Contact details and the "Reach out to us" form (emailed to the admin address).
 *
 * @package FiveByFive_Live
 */

get_header();
$fbl_c    = fbl_contact();
$fbl_sent = fbl_form_sent( 'contact' );
while ( have_posts() ) :
	the_post();
	?>
	<section class="form-hero" aria-labelledby="page-h">
		<div class="wrap">
			<?php fbl_crumbs(); ?>
			<h1 id="page-h" class="page-h"><?php the_title(); ?></h1>
			<?php if ( has_excerpt() ) : ?>
				<p class="lede"><?php echo esc_html( get_the_excerpt() ); ?></p>
			<?php endif; ?>
		</div>
	</section>

	<section class="block contact-block" aria-label="<?php esc_attr_e( 'Contact details and form', 'fivebyfive-live' ); ?>">
		<div class="wrap contact-grid">
			<div class="contact-details">
				<div class="contact-item">
					<h2 class="contact-h"><?php esc_html_e( 'Phone', 'fivebyfive-live' ); ?></h2>
					<p><a class="big-link" href="tel:<?php echo esc_attr( $fbl_c['phone_tel'] ); ?>"><?php echo esc_html( $fbl_c['phone'] ); ?></a><br><a class="big-link" href="tel:<?php echo esc_attr( $fbl_c['phone2_tel'] ); ?>"><?php echo esc_html( $fbl_c['phone2'] ); ?></a></p>
				</div>
				<div class="contact-item">
					<h2 class="contact-h"><?php esc_html_e( 'Email', 'fivebyfive-live' ); ?></h2>
					<p><a class="big-link" href="mailto:<?php echo esc_attr( $fbl_c['email'] ); ?>"><?php echo esc_html( $fbl_c['email'] ); ?></a></p>
				</div>
				<div class="contact-item">
					<h2 class="contact-h"><?php esc_html_e( 'Mail and shop', 'fivebyfive-live' ); ?></h2>
					<address><?php echo esc_html( $fbl_c['street'] ); ?><br><?php echo esc_html( $fbl_c['city'] ); ?></address>
					<p><a class="link-arrow" href="<?php echo esc_url( $fbl_c['maps'] ); ?>" target="_blank" rel="noopener"><?php esc_html_e( "Open 5by5's address in Google Maps", 'fivebyfive-live' ); ?><span class="sr"> <?php esc_html_e( '(opens in a new tab)', 'fivebyfive-live' ); ?></span><?php fbl_the_icon( 'ext-md' ); ?></a></p>
				</div>
				<div class="contact-item">
					<h2 class="contact-h"><?php esc_html_e( 'Planning an event?', 'fivebyfive-live' ); ?></h2>
					<p><?php esc_html_e( 'The quote form asks for the date, venue and services up front, so we can price it faster.', 'fivebyfive-live' ); ?></p>
					<a class="btn btn-ghost" href="<?php echo esc_url( fbl_quote_url() ); ?>"><?php esc_html_e( 'Request a quote', 'fivebyfive-live' ); ?></a>
				</div>
			</div>

			<div class="form-panel">
				<?php if ( $fbl_sent ) : ?>
					<?php fbl_form_confirm( $fbl_sent, __( 'Thanks, message received.', 'fivebyfive-live' ), __( 'Your message went to the 5by5 team by email. They will reply as soon as they can.', 'fivebyfive-live' ), __( 'Write another message', 'fivebyfive-live' ) ); ?>
				<?php else : ?>
					<form class="concept-form" id="contact-form" method="post" action="<?php echo esc_url( get_permalink() ); ?>#contact-form" novalidate data-concept-form aria-labelledby="cf-h">
						<h2 id="cf-h" class="h3"><?php esc_html_e( 'Reach out to us', 'fivebyfive-live' ); ?></h2>
						<p class="form-note"><?php esc_html_e( 'All fields are required unless marked optional.', 'fivebyfive-live' ); ?></p>
						<?php
						fbl_error_summary(
							array(
								'name'    => 'cf-name',
								'email'   => 'cf-email',
								'phone'   => 'cf-phone',
								'message' => 'cf-msg',
							),
							'h3'
						);
						fbl_form_hidden( 'contact' );
						?>
						<div class="field<?php echo esc_attr( fbl_fc( 'name' ) ); ?>">
							<label for="cf-name"><?php esc_html_e( 'Name', 'fivebyfive-live' ); ?></label>
							<input id="cf-name" name="fbl[name]" type="text" autocomplete="name" required data-label="Name" data-error="<?php esc_attr_e( 'Enter your name.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'name' ) ); ?>"<?php fbl_fa( 'name', 'cf-name' ); ?>>
							<?php fbl_ferr( 'name', 'cf-name' ); ?>
						</div>
						<div class="field<?php echo esc_attr( fbl_fc( 'email' ) ); ?>">
							<label for="cf-email"><?php esc_html_e( 'Email', 'fivebyfive-live' ); ?></label>
							<input id="cf-email" name="fbl[email]" type="email" autocomplete="email" required data-label="Email" data-error="<?php esc_attr_e( 'Enter an email address like name@example.com.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'email' ) ); ?>"<?php fbl_fa( 'email', 'cf-email' ); ?>>
							<?php fbl_ferr( 'email', 'cf-email' ); ?>
						</div>
						<div class="field<?php echo esc_attr( fbl_fc( 'phone' ) ); ?>">
							<label for="cf-phone"><?php esc_html_e( 'Phone', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'fivebyfive-live' ); ?></span></label>
							<input id="cf-phone" name="fbl[phone]" type="tel" autocomplete="tel" inputmode="tel" pattern="[0-9 +\(\)\.\-]{7,20}" data-label="Phone" data-error="<?php esc_attr_e( 'Enter a phone number using digits, like 306 555 0123.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'phone' ) ); ?>"<?php fbl_fa( 'phone', 'cf-phone' ); ?>>
							<?php fbl_ferr( 'phone', 'cf-phone' ); ?>
						</div>
						<div class="field<?php echo esc_attr( fbl_fc( 'message' ) ); ?>">
							<label for="cf-msg"><?php esc_html_e( 'Message', 'fivebyfive-live' ); ?></label>
							<textarea id="cf-msg" name="fbl[message]" rows="6" maxlength="2000" required data-label="Message" data-error="<?php esc_attr_e( 'Write a short message so we know how to help.', 'fivebyfive-live' ); ?>"<?php fbl_fa( 'message', 'cf-msg', 'cf-msg-hint' ); ?>><?php echo esc_textarea( fbl_fv( 'message' ) ); ?></textarea>
							<p class="hint" id="cf-msg-hint"><?php esc_html_e( 'Up to 2,000 characters.', 'fivebyfive-live' ); ?></p>
							<?php fbl_ferr( 'message', 'cf-msg' ); ?>
						</div>
						<button class="btn btn-signal btn-lg" type="submit"><?php esc_html_e( 'Send message', 'fivebyfive-live' ); ?></button>
					</form>
				<?php endif; ?>
			</div>
		</div>
	</section>
	<?php
endwhile;
get_footer();
