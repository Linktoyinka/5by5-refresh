<?php
/**
 * Site header.
 *
 * @package FiveByFive_Refresh
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip-link" href="#main"><?php esc_html_e( 'Skip to content', 'fivebyfive' ); ?></a>

<header class="site-header" data-header>
	<div class="wrap site-header__inner">
		<a class="brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" aria-label="<?php esc_attr_e( '5by5 home', 'fivebyfive' ); ?>">
			<?php echo fbf_logo( 'white' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</a>

		<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-btn>
			<span class="menu-btn__label" data-open-label="<?php esc_attr_e( 'Menu', 'fivebyfive' ); ?>" data-close-label="<?php esc_attr_e( 'Close', 'fivebyfive' ); ?>"><?php esc_html_e( 'Menu', 'fivebyfive' ); ?></span>
			<span class="menu-btn__icon" aria-hidden="true"><i></i><i></i></span>
		</button>

		<nav class="nav" id="site-nav" aria-label="<?php esc_attr_e( 'Main', 'fivebyfive' ); ?>" data-nav>
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => false,
					'menu_class'     => 'nav__list',
					'fallback_cb'    => false,
					'depth'          => 2,
					'walker'         => new FBF_Nav_Walker(),
				)
			);
			?>
			<div class="nav__extra">
				<div class="nav__search">
					<button class="search-toggle" type="button" aria-expanded="false" aria-controls="site-search" data-search-btn>
						<?php echo fbf_icon( 'search' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
						<span class="search-toggle__label"><?php esc_html_e( 'Search', 'fivebyfive' ); ?></span>
					</button>
					<div class="search-panel" id="site-search" data-search-panel>
						<?php get_search_form(); ?>
					</div>
				</div>
				<a class="btn btn--lime btn--sm" href="<?php echo esc_url( FBF_BOOKING_URL ); ?>">
					<?php esc_html_e( 'Book a call', 'fivebyfive' ); ?>
					<?php echo fbf_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
			</div>
		</nav>
	</div>
</header>

<main id="main" tabindex="-1">
