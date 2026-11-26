<?php
/**
 * 404: page not found.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

get_header();

/* A "?" on the five-by-five grid: the signal is lost. 1 = lit cell. */
$fbf_mark = '0111010001001100000000100';
?>
<section class="hero lost" aria-labelledby="lost-title">
	<div class="wrap hero__inner">
		<div class="hero__copy">
			<p class="hero__kicker"><?php esc_html_e( 'Error 404', 'fivebyfive' ); ?></p>
			<h1 class="lost__title" id="lost-title"><?php esc_html_e( 'We lost the signal on this page.', 'fivebyfive' ); ?></h1>
			<p class="hero__lede"><?php esc_html_e( 'The page you were looking for has moved or no longer exists. Try one of the pages below, or search the site.', 'fivebyfive' ); ?></p>
			<div class="hero__actions">
				<a class="btn btn--lime btn--lg" href="<?php echo esc_url( home_url( '/' ) ); ?>">
					<?php esc_html_e( 'Go to the home page', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
				<a class="btn btn--ghost btn--lg" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php esc_html_e( 'Contact us', 'fivebyfive' ); ?></a>
			</div>
		</div>
		<div class="hero__grid hero__grid--lost" aria-hidden="true">
			<?php
			for ( $fbf_i = 0; $fbf_i < 25; $fbf_i++ ) {
				printf( '<span class="cell%1$s" style="--i:%2$d"></span>', '1' === $fbf_mark[ $fbf_i ] ? ' is-on' : '', (int) $fbf_i );
			}
			?>
		</div>
	</div>
</section>

<div class="section lost__more">
	<div class="wrap lost__grid">
		<div>
			<h2 class="section-head__title"><?php esc_html_e( 'Search the site', 'fivebyfive' ); ?></h2>
			<div class="lost__search"><?php get_search_form(); ?></div>
		</div>
		<nav aria-labelledby="lost-links-title">
			<h2 class="section-head__title" id="lost-links-title"><?php esc_html_e( 'Popular pages', 'fivebyfive' ); ?></h2>
			<ul class="lost__links" role="list">
				<?php foreach ( fbf_solutions() as $fbf_sol ) : ?>
				<li><a href="<?php echo esc_url( $fbf_sol['url'] ); ?>"><?php echo esc_html( $fbf_sol['title'] ); ?></a></li>
				<?php endforeach; ?>
				<li><a href="<?php echo esc_url( home_url( '/tools/' ) ); ?>"><?php esc_html_e( 'Tools', 'fivebyfive' ); ?></a></li>
				<li><a href="<?php echo esc_url( home_url( '/about-us/' ) ); ?>"><?php esc_html_e( 'About Us', 'fivebyfive' ); ?></a></li>
			</ul>
		</nav>
	</div>
</div>
<?php
get_footer();
