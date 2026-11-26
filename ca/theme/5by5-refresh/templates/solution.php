<?php
/**
 * Template Name: Solution
 *
 * A 5by5 solution page: hero with the page photo, the page's block content,
 * the in-house tools used for this work and client testimonials, then the
 * other solutions.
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
		'websites'                           => 'ill-websites.webp',
		'virtual-and-hybrid-events'          => 'ill-events.webp',
		'microsoft-cloud-and-power-platform' => 'ill-cloud.webp',
		'cybersecurity'                      => 'ill-security.svg',
		'network-and-it-services'            => 'ill-network.webp',
	);

	/* Proof from the seed: 5by5's own tools and testimonials tagged with this solution. */
	$fbf_tools  = fbf_data( 'tools', $fbf_slug );
	$fbf_quotes = array_slice( fbf_data( 'testimonials', $fbf_slug ), 0, 2 );

	/* Hero picture: the page photo, or an illustration of one of 5by5's tools. */
	$fbf_hero_tool = null;
	$fbf_hero_slug = get_post_meta( $fbf_post->ID, '_fbf_hero_tool', true );
	foreach ( fbf_data( 'tools' ) as $fbf_t ) {
		if ( $fbf_t['slug'] === $fbf_hero_slug ) {
			$fbf_hero_tool = $fbf_t;
		}
	}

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
		<?php elseif ( $fbf_hero_tool ) : ?>
		<div class="sol-hero__media sol-hero__media--tool">
			<?php echo fbf_tool_img( $fbf_hero_tool, '(min-width: 64em) 560px, calc(100vw - 2rem)', true ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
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

	<?php if ( $fbf_tools ) : ?>
<section class="section section--ink sol-tools" aria-labelledby="tools-title">
	<div class="wrap">
		<div class="section-head section-head--split">
			<h2 class="section-head__title" id="tools-title"><?php esc_html_e( 'Tools we built for this work', 'fivebyfive' ); ?></h2>
			<p class="section-head__text"><?php esc_html_e( 'When an off-the-shelf product doesn’t fit the job, we build our own.', 'fivebyfive' ); ?></p>
		</div>
		<?php if ( 1 === count( $fbf_tools ) ) : ?>
			<?php $fbf_tool = $fbf_tools[0]; ?>
		<article class="tool-feature" aria-labelledby="tool-<?php echo esc_attr( $fbf_tool['slug'] ); ?>" data-reveal>
			<div class="built-card__media tool-feature__media">
				<?php echo fbf_tool_img( $fbf_tool, '(min-width: 56em) 680px, calc(100vw - 2rem)' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</div>
			<div class="tool-feature__body">
				<p class="built-card__tag"><?php echo esc_html( $fbf_tool['tagline'] ); ?></p>
				<h3 class="tool-feature__name" id="tool-<?php echo esc_attr( $fbf_tool['slug'] ); ?>"><?php echo esc_html( $fbf_tool['name'] ); ?></h3>
				<ul class="fbf-checklist tool-feature__list">
					<?php foreach ( array_slice( $fbf_tool['features'], 0, 3 ) as $fbf_feature ) : ?>
					<li><?php echo esc_html( $fbf_feature ); ?></li>
					<?php endforeach; ?>
				</ul>
				<a class="link-arrow" href="<?php echo esc_url( home_url( '/tools/#' . $fbf_tool['slug'] ) ); ?>">
					<?php /* translators: %s: tool name. */ echo esc_html( sprintf( __( 'More about %s', 'fivebyfive' ), $fbf_tool['name'] ) ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
			</div>
		</article>
		<?php else : ?>
			<ul class="built-grid built-grid--<?php echo (int) min( 4, count( $fbf_tools ) ); ?>" role="list">
			<?php foreach ( $fbf_tools as $fbf_n => $fbf_tool ) : ?>
			<li class="built-card" data-reveal style="--d:<?php echo (int) $fbf_n; ?>">
				<div class="built-card__media">
					<?php echo fbf_tool_img( $fbf_tool, '(min-width: 64em) 420px, (min-width: 40em) 45vw, calc(100vw - 2rem)' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
				<p class="built-card__tag"><?php echo esc_html( $fbf_tool['tagline'] ); ?></p>
				<h3 class="built-card__name"><a href="<?php echo esc_url( home_url( '/tools/#' . $fbf_tool['slug'] ) ); ?>"><?php echo esc_html( $fbf_tool['name'] ); ?></a></h3>
				<p class="built-card__desc"><?php echo esc_html( $fbf_tool['description'] ); ?></p>
			</li>
			<?php endforeach; ?>
		</ul>
		<?php endif; ?>
	</div>
</section>
	<?php endif; ?>

	<?php if ( $fbf_quotes ) : ?>
<section class="section section--white sol-proof" aria-labelledby="proof-title">
	<div class="wrap">
		<?php
		get_template_part(
			'template-parts/testimonials',
			null,
			array(
				'quotes'   => $fbf_quotes,
				'title'    => __( 'What our clients say', 'fivebyfive' ),
				'title_id' => 'proof-title',
			)
		);
		?>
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
					<img src="<?php echo esc_url( fbf_asset( 'img/' . $fbf_ill[ $fbf_other['slug'] ] ) ); ?>" width="240" height="240" alt="" loading="lazy" decoding="async">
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
