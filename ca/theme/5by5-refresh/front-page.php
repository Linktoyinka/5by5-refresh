<?php
/**
 * Home page: hero, solutions, built in-house tools, testimonials, clients.
 *
 * Content comes from the seed (page meta and the fbf_* options), so the
 * template only arranges it.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

/* The "5" drawn on a five-by-five grid: 1 = lit cell. */
$fbf_five = '1111110000111100000111110';

$fbf_ill = array(
	'websites'                           => 'ill-websites.webp',
	'virtual-and-hybrid-events'          => 'ill-events.webp',
	'microsoft-cloud-and-power-platform' => 'ill-cloud.webp',
	'cybersecurity'                      => 'ill-security.svg',
	'network-and-it-services'            => 'ill-network.webp',
);

$fbf_solutions = fbf_solutions();
$fbf_sol_by    = array();
foreach ( $fbf_solutions as $fbf_sol ) {
	$fbf_sol_by[ $fbf_sol['slug'] ] = $fbf_sol;
}
$fbf_quotes  = fbf_data( 'testimonials' );
$fbf_tools   = fbf_data( 'tools' );
?>
<section class="hero" aria-labelledby="hero-title">
	<div class="wrap hero__inner">
		<div class="hero__copy">
			<p class="hero__kicker"><?php esc_html_e( 'Saskatoon technology studio, since 2002', 'fivebyfive' ); ?></p>
			<h1 class="hero__title" id="hero-title"><?php esc_html_e( 'Web, Cloud and', 'fivebyfive' ); ?> <span class="hero__accent"><?php esc_html_e( 'IT Solutions', 'fivebyfive' ); ?></span></h1>
			<p class="hero__lede"><?php esc_html_e( 'We are a full-service IT company dedicated to providing technology solutions that help you grow your business.', 'fivebyfive' ); ?></p>
			<div class="hero__actions">
				<a class="btn btn--lime btn--lg" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">
					<?php esc_html_e( 'Let’s connect', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
				<a class="btn btn--ghost btn--lg" href="#built"><?php esc_html_e( 'See what we build', 'fivebyfive' ); ?></a>
			</div>
		</div>
		<div class="hero__grid" aria-hidden="true">
			<?php
			for ( $fbf_i = 0; $fbf_i < 25; $fbf_i++ ) {
				printf( '<span class="cell%1$s" style="--i:%2$d"></span>', '1' === $fbf_five[ $fbf_i ] ? ' is-on' : '', (int) $fbf_i );
			}
			?>
		</div>
	</div>
</section>

<?php if ( $fbf_solutions ) : ?>
<section class="section home-solutions" id="solutions" aria-labelledby="solutions-title">
	<div class="wrap">
		<div class="section-head section-head--split" data-reveal>
			<h2 class="section-head__title" id="solutions-title"><?php esc_html_e( 'Five ways we help your business grow', 'fivebyfive' ); ?></h2>
			<p class="section-head__text"><?php esc_html_e( 'From the website your customers see to the network your staff rely on, one Saskatoon team looks after all of it.', 'fivebyfive' ); ?></p>
		</div>
		<ul class="solution-list" role="list">
			<?php foreach ( $fbf_solutions as $fbf_n => $fbf_sol ) : ?>
			<li class="solution-row" data-reveal style="--d:<?php echo (int) $fbf_n; ?>">
				<?php if ( isset( $fbf_ill[ $fbf_sol['slug'] ] ) ) : ?>
				<img class="solution-row__ill" src="<?php echo esc_url( fbf_asset( 'img/' . $fbf_ill[ $fbf_sol['slug'] ] ) ); ?>" width="240" height="240" alt="" loading="lazy" decoding="async">
				<?php endif; ?>
				<h3 class="solution-row__title"><a href="<?php echo esc_url( $fbf_sol['url'] ); ?>"><?php echo esc_html( $fbf_sol['title'] ); ?></a></h3>
				<p class="solution-row__text"><?php echo esc_html( $fbf_sol['text'] ? $fbf_sol['text'] : $fbf_sol['desc'] ); ?></p>
				<span class="solution-row__go" aria-hidden="true"><?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
			</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
<?php endif; ?>

<?php
/*
 * Built in-house: four of the tools 5by5 designed and runs (from their Tools
 * page), paired with the College of Dental Surgeons testimonial about the
 * software 5by5 built for them.
 */
$fbf_featured = array_values(
	array_filter(
		$fbf_tools,
		function ( $t ) {
			return ! empty( $t['home'] );
		}
	)
);
$fbf_cdss     = null;
foreach ( $fbf_quotes as $fbf_q ) {
	if ( false !== strpos( $fbf_q['role'], 'Dental Surgeons' ) ) {
		$fbf_cdss = $fbf_q;
	}
}
if ( $fbf_featured ) :
	?>
<section class="section section--ink built" id="built" aria-labelledby="built-title">
	<div class="wrap">
		<div class="section-head section-head--split" data-reveal>
			<h2 class="section-head__title" id="built-title"><?php esc_html_e( 'Built in-house', 'fivebyfive' ); ?></h2>
			<p class="section-head__text built__quote"><?php esc_html_e( 'When an off-the-shelf product doesn’t fit the job, we build our own.', 'fivebyfive' ); ?></p>
		</div>
		<ul class="built-grid" role="list">
			<?php foreach ( $fbf_featured as $fbf_n => $fbf_tool ) : ?>
			<li class="built-card<?php echo 0 === $fbf_n ? ' built-card--lead' : ''; ?>" data-reveal style="--d:<?php echo (int) $fbf_n; ?>">
				<div class="built-card__media">
					<?php echo fbf_tool_img( $fbf_tool, 0 === $fbf_n ? '(min-width: 64em) 720px, calc(100vw - 2rem)' : '(min-width: 64em) 360px, (min-width: 40em) 45vw, calc(100vw - 2rem)' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
				<p class="built-card__tag"><?php echo esc_html( $fbf_tool['tagline'] ); ?></p>
				<h3 class="built-card__name"><a href="<?php echo esc_url( home_url( '/tools/#' . $fbf_tool['slug'] ) ); ?>"><?php echo esc_html( $fbf_tool['name'] ); ?></a></h3>
				<?php if ( 0 === $fbf_n ) : ?>
				<p class="built-card__desc"><?php echo esc_html( $fbf_tool['description'] ); ?></p>
				<?php endif; ?>
			</li>
			<?php endforeach; ?>
		</ul>
		<div class="built__foot">
			<?php if ( $fbf_cdss ) : ?>
				<?php
				get_template_part(
					'template-parts/testimonial',
					null,
					array(
						'row'   => $fbf_cdss,
						'class' => 'quote--dark built__voice',
					)
				);
				?>
			<?php endif; ?>
			<a class="btn btn--lime" href="<?php echo esc_url( home_url( '/tools/' ) ); ?>">
				<?php /* translators: %d: number of tools. */ echo esc_html( sprintf( __( 'See all %d tools', 'fivebyfive' ), count( $fbf_tools ) ) ); ?>
				<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
		</div>
	</div>
</section>
<?php endif; ?>

<?php
if ( $fbf_quotes ) :
	/* Lead with the longest-standing client (LMC Canada, 25+ years). */
	$fbf_lead = 0;
	foreach ( $fbf_quotes as $fbf_k => $fbf_q ) {
		if ( false !== strpos( $fbf_q['role'], 'LMC' ) ) {
			$fbf_lead = $fbf_k;
		}
	}
	$fbf_lead_quote = $fbf_quotes[ $fbf_lead ];
	$fbf_quotes     = array_filter(
		$fbf_quotes,
		function ( $q ) {
			return false === strpos( $q['role'], 'Dental Surgeons' );
		}
	);
	unset( $fbf_quotes[ $fbf_lead ] );
	$fbf_quotes = array_values( $fbf_quotes );
	$fbf_more   = max( 0, count( $fbf_quotes ) - 2 );
	/* translators: %d: number of testimonials. */
	$fbf_more_label = sprintf( _n( 'Show %d more testimonial', 'Show %d more testimonials', $fbf_more, 'fivebyfive' ), $fbf_more );
	?>
<section class="section voices" aria-labelledby="voices-title">
	<div class="wrap">
		<div class="voices__lead" data-reveal>
			<h2 class="voices__title" id="voices-title"><?php esc_html_e( 'What our clients say', 'fivebyfive' ); ?></h2>
			<?php
			get_template_part(
				'template-parts/testimonial',
				null,
				array(
					'row'   => $fbf_lead_quote,
					'class' => 'quote--lead',
				)
			);
			?>
		</div>
		<div class="voices__list" id="more-voices">
			<?php
			foreach ( $fbf_quotes as $fbf_k => $fbf_q ) {
				get_template_part(
					'template-parts/testimonial',
					null,
					array(
						'row'   => $fbf_q,
						'class' => $fbf_k >= 2 ? 'is-extra' : '',
					)
				);
			}
			?>
		</div>
		<?php if ( $fbf_more ) : ?>
		<button class="btn btn--outline voices__toggle" type="button" aria-expanded="false" aria-controls="more-voices" data-more-btn data-more-label="<?php echo esc_attr( $fbf_more_label ); ?>" data-less-label="<?php esc_attr_e( 'Show fewer testimonials', 'fivebyfive' ); ?>"><?php echo esc_html( $fbf_more_label ); ?></button>
		<?php endif; ?>
	</div>
</section>
<?php endif; ?>

<?php get_template_part( 'template-parts/clients' ); ?>


<?php
get_footer();
