<?php
/**
 * Template Name: Quote request
 *
 * The quote request form: event, date and venue, services, contact details.
 * Emailed to the admin address (see inc/forms.php).
 *
 * @package FiveByFive_Live
 */

get_header();
$fbl_c       = fbl_contact();
$fbl_sent    = fbl_form_sent( 'quote' );
$fbl_choices = fbl_quote_choices();
$fbl_svc     = (array) fbl_fv( 'services' );
while ( have_posts() ) :
	the_post();
	?>
	<section class="form-hero" aria-labelledby="page-h">
		<div class="wrap form-hero-grid">
			<div>
				<?php fbl_crumbs(); ?>
				<h1 id="page-h" class="page-h"><?php the_title(); ?></h1>
				<?php if ( has_excerpt() ) : ?>
					<p class="lede"><?php echo esc_html( get_the_excerpt() ); ?></p>
				<?php endif; ?>
			</div>
			<?php if ( ! $fbl_sent ) : ?>
				<ol class="steps" aria-label="<?php esc_attr_e( 'Form sections', 'fivebyfive-live' ); ?>">
					<li><a href="#qf-type"><span aria-hidden="true">1</span><?php esc_html_e( 'The event', 'fivebyfive-live' ); ?></a></li>
					<li><a href="#qf-when"><span aria-hidden="true">2</span><?php esc_html_e( 'Date and venue', 'fivebyfive-live' ); ?></a></li>
					<li><a href="#qf-services"><span aria-hidden="true">3</span><?php esc_html_e( 'Services', 'fivebyfive-live' ); ?></a></li>
					<li><a href="#qf-you"><span aria-hidden="true">4</span><?php esc_html_e( 'Your details', 'fivebyfive-live' ); ?></a></li>
				</ol>
			<?php endif; ?>
		</div>
	</section>

	<section class="block quote-block" aria-label="<?php esc_attr_e( 'Quote request form', 'fivebyfive-live' ); ?>">
		<div class="wrap quote-grid">
			<div class="form-panel">
				<?php if ( $fbl_sent ) : ?>
					<?php fbl_form_confirm( $fbl_sent, __( 'Request received. Loud and clear.', 'fivebyfive-live' ), __( 'Your request went to the 5by5 Live team by email. They will follow up with questions and a quote. Here is what you sent:', 'fivebyfive-live' ), __( 'Start another request', 'fivebyfive-live' ) ); ?>
				<?php else : ?>
				<form class="concept-form" id="quote-form" method="post" action="<?php echo esc_url( get_permalink() ); ?>#quote-form" novalidate data-concept-form aria-labelledby="page-h">
					<p class="form-note"><?php esc_html_e( 'All fields are required unless marked optional.', 'fivebyfive-live' ); ?></p>
					<?php
					fbl_error_summary(
						array(
							'event_type' => 'qf-type',
							'date'       => 'qf-date',
							'venue'      => 'qf-venue',
							'city'       => 'qf-city',
							'services'   => 'qf-services',
							'name'       => 'qf-name',
							'email'      => 'qf-email',
							'phone'      => 'qf-phone',
							'message'    => 'qf-msg',
						)
					);
					fbl_form_hidden( 'quote' );
					?>

					<fieldset class="group<?php echo esc_attr( fbl_fc( 'event_type' ) ); ?>" id="qf-type" data-required-group data-label="Event type" data-error="<?php esc_attr_e( 'Choose the type of event.', 'fivebyfive-live' ); ?>"<?php echo fbl_fe( 'event_type' ) ? ' aria-describedby="qf-type-error"' : ''; ?>>
						<legend><span class="legend-num" aria-hidden="true">1</span><?php esc_html_e( 'What kind of event is it?', 'fivebyfive-live' ); ?></legend>
						<div class="tiles">
							<?php foreach ( $fbl_choices['event_type'] as $fbl_opt ) : ?>
								<label class="tile"><input type="radio" name="fbl[event_type]" value="<?php echo esc_attr( $fbl_opt ); ?>"<?php checked( fbl_fv( 'event_type' ), $fbl_opt ); ?>><span><?php echo esc_html( $fbl_opt ); ?></span></label>
							<?php endforeach; ?>
						</div>
						<?php fbl_ferr( 'event_type', 'qf-type' ); ?>
					</fieldset>

					<div class="field">
						<label for="qf-name-ev"><?php esc_html_e( 'Event name', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'fivebyfive-live' ); ?></span></label>
						<input id="qf-name-ev" name="fbl[event_name]" type="text" data-label="Event name" aria-describedby="qf-name-ev-hint" value="<?php echo esc_attr( fbl_fv( 'event_name' ) ); ?>">
						<p class="hint" id="qf-name-ev-hint"><?php esc_html_e( 'For example: Spring gala, annual convention, album release show.', 'fivebyfive-live' ); ?></p>
					</div>

					<fieldset class="group plain" id="qf-when">
						<legend><span class="legend-num" aria-hidden="true">2</span><?php esc_html_e( 'When and where?', 'fivebyfive-live' ); ?></legend>
						<div class="field-row">
							<div class="field<?php echo esc_attr( fbl_fc( 'date' ) ); ?>">
								<label for="qf-date"><?php esc_html_e( 'Event date', 'fivebyfive-live' ); ?></label>
								<input id="qf-date" name="fbl[date]" type="date" required data-min-today min="<?php echo esc_attr( wp_date( 'Y-m-d' ) ); ?>" data-label="Date" data-error="<?php esc_attr_e( "Choose the event date. It can't be in the past.", 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'date' ) ); ?>"<?php fbl_fa( 'date', 'qf-date' ); ?>>
								<?php fbl_ferr( 'date', 'qf-date' ); ?>
							</div>
							<div class="field">
								<label for="qf-days"><?php esc_html_e( 'How many days?', 'fivebyfive-live' ); ?></label>
								<select id="qf-days" name="fbl[days]" data-label="Days">
									<?php foreach ( $fbl_choices['days'] as $fbl_opt ) : ?>
										<option<?php selected( fbl_fv( 'days' ), $fbl_opt ); ?>><?php echo esc_html( $fbl_opt ); ?></option>
									<?php endforeach; ?>
								</select>
							</div>
						</div>
						<div class="field-row">
							<div class="field<?php echo esc_attr( fbl_fc( 'venue' ) ); ?>">
								<label for="qf-venue"><?php esc_html_e( 'Venue', 'fivebyfive-live' ); ?></label>
								<input id="qf-venue" name="fbl[venue]" type="text" required data-label="Venue" data-error="<?php esc_attr_e( 'Enter the venue, or write "not booked yet".', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'venue' ) ); ?>"<?php fbl_fa( 'venue', 'qf-venue', 'qf-venue-hint' ); ?>>
								<p class="hint" id="qf-venue-hint"><?php esc_html_e( 'Name of the hall, theatre, hotel or site. "Not booked yet" is fine.', 'fivebyfive-live' ); ?></p>
								<?php fbl_ferr( 'venue', 'qf-venue' ); ?>
							</div>
							<div class="field<?php echo esc_attr( fbl_fc( 'city' ) ); ?>">
								<label for="qf-city"><?php esc_html_e( 'City', 'fivebyfive-live' ); ?></label>
								<input id="qf-city" name="fbl[city]" type="text" autocomplete="address-level2" required data-label="City" data-error="<?php esc_attr_e( 'Enter the city or town.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'city' ) ); ?>"<?php fbl_fa( 'city', 'qf-city' ); ?>>
								<?php fbl_ferr( 'city', 'qf-city' ); ?>
							</div>
						</div>
						<div class="field">
							<label for="qf-size"><?php esc_html_e( 'Expected audience', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'fivebyfive-live' ); ?></span></label>
							<select id="qf-size" name="fbl[audience]" data-label="Audience">
								<option value=""><?php esc_html_e( 'Not sure yet', 'fivebyfive-live' ); ?></option>
								<?php foreach ( $fbl_choices['audience'] as $fbl_opt ) : ?>
									<option<?php selected( fbl_fv( 'audience' ), $fbl_opt ); ?>><?php echo esc_html( $fbl_opt ); ?></option>
								<?php endforeach; ?>
							</select>
						</div>
					</fieldset>

					<fieldset class="group<?php echo esc_attr( fbl_fc( 'services' ) ); ?>" id="qf-services" data-required-group data-label="Services" data-error="<?php esc_attr_e( 'Choose at least one service.', 'fivebyfive-live' ); ?>"<?php echo fbl_fe( 'services' ) ? ' aria-describedby="qf-services-error"' : ''; ?>>
						<legend><span class="legend-num" aria-hidden="true">3</span><?php esc_html_e( 'What do you need?', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( 'Choose all that apply.', 'fivebyfive-live' ); ?></span></legend>
						<div class="tiles checks">
							<?php foreach ( $fbl_choices['services'] as $fbl_opt => $fbl_desc ) : ?>
								<label class="tile"><input type="checkbox" name="fbl[services][]" value="<?php echo esc_attr( $fbl_opt ); ?>"<?php checked( in_array( $fbl_opt, $fbl_svc, true ) ); ?>><span><?php echo esc_html( $fbl_opt ); ?><small><?php echo esc_html( $fbl_desc ); ?></small></span></label>
							<?php endforeach; ?>
						</div>
						<?php fbl_ferr( 'services', 'qf-services' ); ?>
					</fieldset>

					<fieldset class="group plain" id="qf-you">
						<legend><span class="legend-num" aria-hidden="true">4</span><?php esc_html_e( 'Your details', 'fivebyfive-live' ); ?></legend>
						<div class="field-row">
							<div class="field<?php echo esc_attr( fbl_fc( 'name' ) ); ?>">
								<label for="qf-name"><?php esc_html_e( 'Your name', 'fivebyfive-live' ); ?></label>
								<input id="qf-name" name="fbl[name]" type="text" autocomplete="name" required data-label="Name" data-error="<?php esc_attr_e( 'Enter your name.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'name' ) ); ?>"<?php fbl_fa( 'name', 'qf-name' ); ?>>
								<?php fbl_ferr( 'name', 'qf-name' ); ?>
							</div>
							<div class="field">
								<label for="qf-org"><?php esc_html_e( 'Organization', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'fivebyfive-live' ); ?></span></label>
								<input id="qf-org" name="fbl[organization]" type="text" autocomplete="organization" data-label="Organization" value="<?php echo esc_attr( fbl_fv( 'organization' ) ); ?>">
							</div>
						</div>
						<div class="field-row">
							<div class="field<?php echo esc_attr( fbl_fc( 'email' ) ); ?>">
								<label for="qf-email"><?php esc_html_e( 'Email', 'fivebyfive-live' ); ?></label>
								<input id="qf-email" name="fbl[email]" type="email" autocomplete="email" required data-label="Email" data-error="<?php esc_attr_e( 'Enter an email address like name@example.com.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'email' ) ); ?>"<?php fbl_fa( 'email', 'qf-email' ); ?>>
								<?php fbl_ferr( 'email', 'qf-email' ); ?>
							</div>
							<div class="field<?php echo esc_attr( fbl_fc( 'phone' ) ); ?>">
								<label for="qf-phone"><?php esc_html_e( 'Phone', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'fivebyfive-live' ); ?></span></label>
								<input id="qf-phone" name="fbl[phone]" type="tel" autocomplete="tel" inputmode="tel" pattern="[0-9 +\(\)\.\-]{7,20}" data-label="Phone" data-error="<?php esc_attr_e( 'Enter a phone number using digits, like 306 555 0123.', 'fivebyfive-live' ); ?>" value="<?php echo esc_attr( fbl_fv( 'phone' ) ); ?>"<?php fbl_fa( 'phone', 'qf-phone' ); ?>>
								<?php fbl_ferr( 'phone', 'qf-phone' ); ?>
							</div>
						</div>
						<div class="field<?php echo esc_attr( fbl_fc( 'message' ) ); ?>">
							<label for="qf-msg"><?php esc_html_e( 'Anything else?', 'fivebyfive-live' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'fivebyfive-live' ); ?></span></label>
							<textarea id="qf-msg" name="fbl[message]" rows="5" maxlength="2000" data-label="Notes"<?php fbl_fa( 'message', 'qf-msg', 'qf-msg-hint' ); ?>><?php echo esc_textarea( fbl_fv( 'message' ) ); ?></textarea>
							<p class="hint" id="qf-msg-hint"><?php esc_html_e( 'Stage plot, run of show, budget, load-in times. Up to 2,000 characters.', 'fivebyfive-live' ); ?></p>
							<?php fbl_ferr( 'message', 'qf-msg' ); ?>
						</div>
					</fieldset>

					<button class="btn btn-signal btn-lg" type="submit"><?php esc_html_e( 'Send quote request', 'fivebyfive-live' ); ?></button>
				</form>
				<?php endif; ?>
			</div>

			<aside class="quote-aside" aria-labelledby="aside-h">
				<h2 id="aside-h" class="contact-h"><?php esc_html_e( 'Rather talk it through?', 'fivebyfive-live' ); ?></h2>
				<p><a class="big-link" href="tel:<?php echo esc_attr( $fbl_c['phone_tel'] ); ?>"><?php echo esc_html( $fbl_c['phone'] ); ?></a></p>
				<p><a class="big-link" href="mailto:<?php echo esc_attr( $fbl_c['email'] ); ?>"><?php echo esc_html( $fbl_c['email'] ); ?></a></p>
				<p class="aside-note"><?php esc_html_e( 'Over 20 years of live performance and webcasting, from The Northern Pikes to Telemiracle.', 'fivebyfive-live' ); ?></p>
			</aside>
		</div>
	</section>
	<?php
endwhile;
get_footer();
