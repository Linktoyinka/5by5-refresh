<?php
/**
 * Fallback template (posts, archives, search). The site itself is pages only.
 *
 * @package FiveByFive_Live
 */

get_header();
?>
<section class="form-hero" aria-labelledby="page-h">
	<div class="wrap">
		<h1 id="page-h" class="page-h"><?php echo esc_html( is_singular() ? get_the_title() : wp_strip_all_tags( get_the_archive_title() ) ); ?></h1>
	</div>
</section>
<section class="block">
	<div class="wrap prose">
		<?php
		if ( have_posts() ) :
			while ( have_posts() ) :
				the_post();
				if ( is_singular() ) {
					the_content();
				} else {
					echo '<h2 class="h3"><a href="' . esc_url( get_permalink() ) . '">' . esc_html( get_the_title() ) . '</a></h2>';
					echo '<p>' . esc_html( get_the_excerpt() ) . '</p>';
				}
			endwhile;
		else :
			echo '<p>' . esc_html__( 'Nothing here yet.', 'fivebyfive-live' ) . '</p>';
		endif;
		?>
	</div>
</section>
<?php
get_footer();
