<?php
/**
 * Template Name: Tools
 *
 * The eight tools 5by5 built and runs in-house, from the seeded tool list.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

$fbf_tools = fbf_data( 'tools' );

while ( have_posts() ) :
	the_post();
	get_template_part( 'template-parts/page-hero' );
	?>
<div class="section tools">
	<div class="wrap">
		<div class="tools__intro">
			<div class="entry"><?php the_content(); ?></div>
			<?php if ( $fbf_tools ) : ?>
			<nav class="tools__toc" aria-labelledby="toc-title">
				<h2 class="tools__toc-title" id="toc-title"><?php esc_html_e( 'On this page', 'fivebyfive' ); ?></h2>
				<ul role="list">
					<?php foreach ( $fbf_tools as $fbf_tool ) : ?>
					<li><a href="#<?php echo esc_attr( $fbf_tool['slug'] ); ?>"><?php echo esc_html( $fbf_tool['name'] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
				<p class="tools__note"><?php esc_html_e( 'Most of the screens shown on this page are illustrations with sample data.', 'fivebyfive' ); ?></p>
			</nav>
			<?php endif; ?>
		</div>

		<?php foreach ( $fbf_tools as $fbf_n => $fbf_tool ) : ?>
		<article class="tool<?php echo $fbf_n % 2 ? ' tool--flip' : ''; ?>" id="<?php echo esc_attr( $fbf_tool['slug'] ); ?>" aria-labelledby="<?php echo esc_attr( $fbf_tool['slug'] ); ?>-title">
			<div class="tool__media" data-reveal>
				<?php $fbf_base = 'img/tools/' . $fbf_tool['slug']; ?>
				<img src="<?php echo esc_url( fbf_asset( $fbf_base . '-640.webp' ) ); ?>" srcset="<?php echo esc_url( fbf_asset( $fbf_base . '-640.webp' ) ); ?> 640w, <?php echo esc_url( fbf_asset( $fbf_base . '-1200.webp' ) ); ?> 1200w" sizes="(min-width: 76em) 640px, (min-width: 56em) 52vw, calc(100vw - 2rem)" width="1200" height="750" alt="<?php echo esc_attr( $fbf_tool['alt'] ); ?>" loading="lazy" decoding="async">
			</div>
			<div class="tool__body">
				<p class="tool__tagline"><?php echo esc_html( $fbf_tool['tagline'] ); ?></p>
				<h2 class="tool__name" id="<?php echo esc_attr( $fbf_tool['slug'] ); ?>-title"><?php echo esc_html( $fbf_tool['name'] ); ?></h2>
				<p class="tool__desc"><?php echo esc_html( $fbf_tool['description'] ); ?></p>
				<ul class="fbf-checklist tool__features">
					<?php foreach ( $fbf_tool['features'] as $fbf_feature ) : ?>
					<li><?php echo esc_html( $fbf_feature ); ?></li>
					<?php endforeach; ?>
				</ul>
				<div class="tool__cta">
					<a class="btn btn--outline" href="<?php echo esc_url( $fbf_tool['url'] ); ?>">
						<?php echo esc_html( $fbf_tool['cta'] ); ?>
						<?php echo fbf_icon( 'arrow-out' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</a>
					<span class="tool__access"><?php echo esc_html( $fbf_tool['access'] ); ?></span>
				</div>
			</div>
		</article>
		<?php endforeach; ?>

		<section class="tool tools__concept" aria-labelledby="register-title">
			<div class="tool__body">
				<p class="tool__tagline"><?php esc_html_e( 'Event registration and check-in', 'fivebyfive' ); ?></p>
				<h2 class="tool__name" id="register-title"><?php esc_html_e( '5by5 Register', 'fivebyfive' ); ?></h2>
				<p class="tool__desc"><?php esc_html_e( 'A companion concept built alongside this refresh for the conferences and hybrid events 5by5 produces: registration and payment, tickets, an online join page, a check-in desk and an organizer dashboard.', 'fivebyfive' ); ?></p>
				<p class="tool__access"><?php esc_html_e( 'A concept by Abdullahi Afolabi, not a 5by5 product.', 'fivebyfive' ); ?></p>
			</div>
			<div class="tool__cta">
				<a class="btn btn--outline" href="https://5by5-register-concept.vercel.app" target="_blank" rel="noopener">
					<?php esc_html_e( 'Open 5by5 Register', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow-out' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<span class="screen-reader-text"><?php esc_html_e( '(opens in a new tab)', 'fivebyfive' ); ?></span>
				</a>
			</div>
		</section>

		<section class="tools__build" aria-labelledby="build-title">
			<h2 class="section-head__title" id="build-title"><?php esc_html_e( 'Need something built?', 'fivebyfive' ); ?></h2>
			<p><?php esc_html_e( 'If the software you need doesn’t exist yet, we can design and build it with you.', 'fivebyfive' ); ?></p>
			<a class="btn btn--lime" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">
				<?php esc_html_e( 'Get in touch', 'fivebyfive' ); ?>
				<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
			</a>
		</section>
	</div>
</div>
	<?php
endwhile;

get_footer();
