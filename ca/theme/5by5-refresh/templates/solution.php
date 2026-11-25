<?php
/**
 * Template Name: Solution
 *
 * A 5by5 solution page: hero with the page photo, the page's block content,
 * related case studies and testimonials, then the other solutions.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

while ( have_posts() ) :
	the_post();

	$fbf_post      = get_post();
	$fbf_ancestors = get_post_ancestors( $fbf_post );
	$fbf_root      = $fbf_ancestors ? get_post( end( $fbf_ancestors ) ) : $fbf_post;
	$fbf_slug      = $fbf_root->post_name;

	$fbf_ill = array(
		'websites'                           => 'ill-websites',
		'virtual-and-hybrid-events'          => 'ill-events',
		'microsoft-cloud-and-power-platform' => 'ill-cloud',
		'cybersecurity'                      => 'ill-security',
		'network-and-it-services'            => 'ill-network',
	);

	/* Proof from the seed: case studies and testimonials tagged with this solution. */
	$fbf_cases  = 'hosting-and-maintenance' === $fbf_post->post_name ? array() : fbf_data( 'case_studies', $fbf_slug );
	$fbf_quotes = array_slice( fbf_data( 'testimonials', $fbf_slug ), 0, $fbf_cases ? 2 : 3 );

	/* Section nav for a solution with sub-pages (Websites). */
	$fbf_family = get_pages(
		array(
			'parent'      => $fbf_root->ID,
			'sort_column' => 'menu_order',
		)
	);
	?>
<section class="sol-hero" aria-labelledby="page-title">
	<div class="wrap sol-hero__inner">
		<div class="sol-hero__copy">
			<?php get_template_part( 'template-parts/crumbs' ); ?>
			<h1 class="sol-hero__title" id="page-title"><?php the_title(); ?></h1>
			<?php if ( fbf_intro() ) : ?>
				<p class="sol-hero__intro"><?php echo esc_html( fbf_intro() ); ?></p>
			<?php endif; ?>
			<div class="sol-hero__actions">
				<a class="btn btn--lime btn--lg" href="<?php echo esc_url( fbf_booking_url() ); ?>">
					<?php esc_html_e( 'Book a call', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
				<a class="btn btn--ghost btn--lg" href="tel:<?php echo esc_attr( FBF_PHONE_TEL ); ?>">
					<?php echo fbf_icon( 'phone' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<span class="screen-reader-text"><?php esc_html_e( 'Call', 'fivebyfive' ); ?></span>
					<?php echo esc_html( FBF_PHONE ); ?>
				</a>
			</div>
		</div>
		<?php if ( has_post_thumbnail() ) : ?>
		<div class="sol-hero__media">
			<?php
			the_post_thumbnail(
				'full',
				array(
					'sizes'         => '(min-width: 64em) 560px, calc(100vw - 2rem)',
					'loading'       => 'eager',
					'fetchpriority' => 'high',
					'decoding'      => 'async',
				)
			);
			?>
		</div>
		<?php endif; ?>
	</div>
</section>

	<?php if ( $fbf_family ) : ?>
<nav class="subnav" aria-label="<?php echo esc_attr( get_the_title( $fbf_root ) ); ?>">
	<div class="wrap">
		<ul class="subnav__list" role="list">
			<li><a href="<?php echo esc_url( get_permalink( $fbf_root ) ); ?>"<?php echo $fbf_root->ID === $fbf_post->ID ? ' aria-current="page"' : ''; ?>><?php esc_html_e( 'Overview', 'fivebyfive' ); ?></a></li>
			<?php foreach ( $fbf_family as $fbf_child ) : ?>
			<li><a href="<?php echo esc_url( get_permalink( $fbf_child ) ); ?>"<?php echo $fbf_child->ID === $fbf_post->ID ? ' aria-current="page"' : ''; ?>><?php echo esc_html( str_replace( 'Website ', '', get_the_title( $fbf_child ) ) ); ?></a></li>
			<?php endforeach; ?>
		</ul>
	</div>
</nav>
	<?php endif; ?>

<div class="section sol-body">
	<div class="wrap entry">
		<?php the_content(); ?>
	</div>
</div>

	<?php if ( $fbf_cases || $fbf_quotes ) : ?>
<section class="section section--white sol-proof" aria-labelledby="proof-title">
	<div class="wrap">
		<h2 class="section-head__title sol-proof__title" id="proof-title"><?php echo $fbf_cases ? esc_html__( 'Selected work', 'fivebyfive' ) : esc_html__( 'What our clients say', 'fivebyfive' ); ?></h2>
		<?php foreach ( $fbf_cases as $fbf_case ) : ?>
		<article class="sol-case<?php echo ! empty( $fbf_case['fit'] ) ? ' case--contain' : ''; ?>" aria-labelledby="case-<?php echo esc_attr( $fbf_case['slug'] ); ?>" data-reveal>
			<div class="case__media">
				<?php echo fbf_media_img( $fbf_case['image'], '(min-width: 56em) 420px, calc(100vw - 2rem)' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
			<div class="sol-case__body">
				<p class="sol-case__summary"><?php echo esc_html( $fbf_case['summary'] ); ?></p>
				<h3 class="sol-case__title" id="case-<?php echo esc_attr( $fbf_case['slug'] ); ?>"><?php echo esc_html( $fbf_case['title'] ); ?></h3>
				<?php if ( ! empty( $fbf_case['figure'] ) ) : ?>
				<p class="sol-case__figure"><strong><?php echo esc_html( $fbf_case['figure'] ); ?></strong> <?php echo esc_html( $fbf_case['figure_label'] ); ?></p>
				<?php endif; ?>
				<p class="sol-case__text"><?php echo esc_html( $fbf_case['text'] ); ?></p>
			</div>
		</article>
		<?php endforeach; ?>
		<?php if ( $fbf_quotes ) : ?>
		<div class="sol-quotes">
			<?php
			foreach ( $fbf_quotes as $fbf_q ) {
				get_template_part( 'template-parts/testimonial', null, array( 'row' => $fbf_q ) );
			}
			?>
		</div>
		<?php endif; ?>
	</div>
</section>
	<?php endif; ?>

	<?php
	$fbf_others = array_filter(
		fbf_solutions(),
		function ( $s ) use ( $fbf_slug ) {
			return $s['slug'] !== $fbf_slug;
		}
	);
	if ( $fbf_others ) :
		?>
<nav class="section sol-more" aria-labelledby="more-title">
	<div class="wrap">
		<h2 class="section-head__title" id="more-title"><?php esc_html_e( 'More solutions', 'fivebyfive' ); ?></h2>
		<ul class="sol-more__list" role="list">
			<?php foreach ( $fbf_others as $fbf_other ) : ?>
			<li>
				<a class="sol-more__link" href="<?php echo esc_url( $fbf_other['url'] ); ?>">
					<?php if ( isset( $fbf_ill[ $fbf_other['slug'] ] ) ) : ?>
					<img src="<?php echo esc_url( fbf_asset( 'img/' . $fbf_ill[ $fbf_other['slug'] ] . '.webp' ) ); ?>" width="240" height="240" alt="" loading="lazy" decoding="async">
					<?php endif; ?>
					<span class="sol-more__name"><?php echo esc_html( $fbf_other['title'] ); ?></span>
					<span class="sol-more__desc"><?php echo esc_html( $fbf_other['desc'] ); ?></span>
				</a>
			</li>
			<?php endforeach; ?>
		</ul>
	</div>
</nav>
		<?php
	endif;
endwhile;

get_footer();
