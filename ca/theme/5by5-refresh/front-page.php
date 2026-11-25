<?php
/**
 * Home page: hero, solutions, selected work, testimonials, clients, tools.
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
	'websites'                           => 'ill-websites',
	'virtual-and-hybrid-events'          => 'ill-events',
	'microsoft-cloud-and-power-platform' => 'ill-cloud',
	'cybersecurity'                      => 'ill-security',
	'network-and-it-services'            => 'ill-network',
);

$fbf_solutions = fbf_solutions();
$fbf_sol_by    = array();
foreach ( $fbf_solutions as $fbf_sol ) {
	$fbf_sol_by[ $fbf_sol['slug'] ] = $fbf_sol;
}
$fbf_cases   = fbf_data( 'case_studies' );
$fbf_quotes  = fbf_data( 'testimonials' );
$fbf_clients = fbf_data( 'clients' );
$fbf_tools   = fbf_data( 'tools' );
$fbf_dev     = get_page_by_path( 'websites/development' );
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
				<a class="btn btn--ghost btn--lg" href="#work"><?php esc_html_e( 'See our work', 'fivebyfive' ); ?></a>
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
				<img class="solution-row__ill" src="<?php echo esc_url( fbf_asset( 'img/' . $fbf_ill[ $fbf_sol['slug'] ] . '.webp' ) ); ?>" width="240" height="240" alt="" loading="lazy" decoding="async">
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
if ( $fbf_cases ) :
	$fbf_feature = $fbf_cases[0];
	$fbf_rest    = array_slice( $fbf_cases, 1 );
	?>
<section class="section section--ink work" id="work" aria-labelledby="work-title">
	<div class="wrap">
		<div class="section-head section-head--split" data-reveal>
			<h2 class="section-head__title" id="work-title"><?php esc_html_e( 'We’re proud of what we do', 'fivebyfive' ); ?></h2>
			<p class="section-head__text"><?php esc_html_e( 'We’ve helped dozens of companies grow and succeed in today’s competitive marketplace. A few projects from our portfolio:', 'fivebyfive' ); ?></p>
		</div>

		<article class="case case--feature" aria-labelledby="case-<?php echo esc_attr( $fbf_feature['slug'] ); ?>" data-reveal>
			<div class="case__media">
				<?php echo fbf_media_img( $fbf_feature['image'], '(min-width: 64em) 640px, (min-width: 40em) 90vw, calc(100vw - 2rem)' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
			<div class="case__body">
				<p class="case__summary"><?php echo esc_html( $fbf_feature['summary'] ); ?></p>
				<h3 class="case__title" id="case-<?php echo esc_attr( $fbf_feature['slug'] ); ?>"><?php echo esc_html( $fbf_feature['title'] ); ?></h3>
				<?php if ( ! empty( $fbf_feature['figure'] ) ) : ?>
				<p class="case__figure"><span class="case__figure-num"><?php echo esc_html( $fbf_feature['figure'] ); ?></span> <span class="case__figure-label"><?php echo esc_html( $fbf_feature['figure_label'] ); ?></span></p>
				<?php endif; ?>
				<p class="case__text"><?php echo esc_html( $fbf_feature['text'] ); ?></p>
				<?php if ( isset( $fbf_sol_by[ $fbf_feature['solution'] ] ) ) : ?>
				<a class="link-arrow" href="<?php echo esc_url( $fbf_sol_by[ $fbf_feature['solution'] ]['url'] ); ?>">
					<?php echo esc_html( $fbf_sol_by[ $fbf_feature['solution'] ]['title'] ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
				<?php endif; ?>
			</div>
		</article>

		<div class="case-grid">
			<?php foreach ( $fbf_rest as $fbf_n => $fbf_case ) : ?>
			<article class="case case--<?php echo 0 === $fbf_n ? 'tall' : 'row'; ?><?php echo ! empty( $fbf_case['fit'] ) ? ' case--contain' : ''; ?>" aria-labelledby="case-<?php echo esc_attr( $fbf_case['slug'] ); ?>" data-reveal style="--d:<?php echo (int) $fbf_n; ?>">
				<div class="case__media">
					<?php echo fbf_media_img( $fbf_case['image'], 0 === $fbf_n ? '(min-width: 64em) 560px, calc(100vw - 2rem)' : '(min-width: 64em) 240px, calc(100vw - 2rem)' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
				<div class="case__body">
					<p class="case__summary"><?php echo esc_html( $fbf_case['summary'] ); ?></p>
					<h3 class="case__title" id="case-<?php echo esc_attr( $fbf_case['slug'] ); ?>"><?php echo esc_html( $fbf_case['title'] ); ?></h3>
					<p class="case__text"><?php echo esc_html( $fbf_case['text'] ); ?></p>
				</div>
			</article>
			<?php endforeach; ?>
		</div>
		<?php if ( $fbf_dev ) : ?>
		<p class="work__more" data-reveal>
			<a class="link-arrow" href="<?php echo esc_url( get_permalink( $fbf_dev ) ); ?>">
				<?php esc_html_e( 'How we build websites and apps', 'fivebyfive' ); ?>
				<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
		</p>
		<?php endif; ?>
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

<?php if ( $fbf_clients ) : ?>
<section class="section section--white clients" aria-labelledby="clients-title">
	<div class="wrap">
		<div class="section-head section-head--split" data-reveal>
			<h2 class="section-head__title" id="clients-title"><?php esc_html_e( 'Our clients', 'fivebyfive' ); ?></h2>
			<p class="section-head__text"><?php esc_html_e( 'Our team has had the pleasure of partnering with many great organizations across a broad range of industries. We value and appreciate each and every client we work with.', 'fivebyfive' ); ?></p>
		</div>
		<ul class="logo-wall" role="list">
			<?php foreach ( $fbf_clients as $fbf_client ) : ?>
			<li><img src="<?php echo esc_url( fbf_asset( 'img/clients/' . $fbf_client['file'] ) ); ?>" width="200" height="150" alt="<?php echo esc_attr( $fbf_client['name'] ); ?>" loading="lazy" decoding="async"></li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
<?php endif; ?>

<?php if ( $fbf_tools ) : ?>
<section class="section section--ink built" aria-labelledby="built-title">
	<div class="wrap built__inner">
		<div class="built__copy" data-reveal>
			<h2 class="section-head__title" id="built-title"><?php esc_html_e( 'Tools we’ve built', 'fivebyfive' ); ?></h2>
			<p class="built__quote"><?php esc_html_e( 'When an off-the-shelf product doesn’t fit the job, we build our own.', 'fivebyfive' ); ?></p>
			<p class="built__text"><?php esc_html_e( 'Software we designed, built and run in-house, for our own work and for the people we work with.', 'fivebyfive' ); ?></p>
			<a class="btn btn--lime" href="<?php echo esc_url( home_url( '/tools/' ) ); ?>">
				<?php /* translators: %d: number of tools. */ echo esc_html( sprintf( __( 'See all %d tools', 'fivebyfive' ), count( $fbf_tools ) ) ); ?>
				<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
		</div>
		<ul class="tool-list" role="list">
			<?php foreach ( $fbf_tools as $fbf_n => $fbf_tool ) : ?>
			<li data-reveal style="--d:<?php echo (int) ( $fbf_n % 4 ); ?>">
				<a class="tool-list__link" href="<?php echo esc_url( home_url( '/tools/#' . $fbf_tool['slug'] ) ); ?>">
					<span class="tool-list__name"><?php echo esc_html( $fbf_tool['name'] ); ?></span>
					<span class="tool-list__tag"><?php echo esc_html( $fbf_tool['tagline'] ); ?></span>
				</a>
			</li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
<?php endif; ?>
<?php
get_footer();
