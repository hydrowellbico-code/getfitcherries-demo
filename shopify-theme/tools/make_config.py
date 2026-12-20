"""Write config/settings_schema.json and locales/en.default.json (values = live store).
Usage: python -I shopify-theme/tools/make_config.py"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def color(id_, label, default):
    return {"type": "color", "id": id_, "label": label, "default": default}


def transform(id_, label, default):
    return {"type": "select", "id": id_, "label": label, "default": default,
            "options": [{"value": "none", "label": "None"}, {"value": "uppercase", "label": "Uppercase"},
                        {"value": "capitalize", "label": "Capitalize"}, {"value": "lowercase", "label": "Lowercase"}]}


schema = [
    {"name": "theme_info", "theme_name": "Cherries", "theme_version": "1.0.0", "theme_author": "Cherries (Stiletto)",
     "theme_documentation_url": "https://getfitcherries.com", "theme_support_url": "https://getfitcherries.com/pages/contact"},
    {"name": "Colors", "settings": [
        {"type": "header", "content": "Text"},
        color("color_text", "Text", "#111111"),
        color("color_text_link", "Links", "#000000"),
        color("color_text_error", "Error messages", "#D02F2E"),
        color("color_text_success", "Success messages", "#478947"),
        {"type": "header", "content": "Background"},
        color("color_background", "Background", "#ffffff"),
        color("color_border", "Borders", "#aaaaaa"),
        color("color_overlay", "Modal overlay", "#000000"),
        {"type": "header", "content": "Inputs and buttons"},
        color("color_border_input", "Input border", "#aaaaaa"),
        color("color_text_input", "Input text", "#111111"),
        color("color_background_button", "Button background", "#111111"),
        color("color_text_button", "Button text", "#ffefef"),
        {"type": "header", "content": "Badges"},
        color("color_text_sale_badge", "Sale badge text", "#C31818"),
        color("color_background_sold_badge", "Sold out badge background", "#414141"),
        color("color_text_sold_badge", "Sold out badge text", "#ffffff"),
        {"type": "header", "content": "Header and footer"},
        color("color_background_header", "Header background", "#ffffff"),
        color("color_text_header", "Header text", "#000000"),
        color("color_icon_header", "Header icons", "#000000"),
        color("color_shadow_header", "Header shadow", "#000000"),
        color("color_background_footer", "Footer background", "#f6f7f8"),
        color("color_text_footer", "Footer text", "#000000"),
        {"type": "header", "content": "Products"},
        color("color_products_sale_price", "Sale price", "#C31818"),
        color("color_products_rating_star", "Rating stars", "#000000"),
        color("color_products_stock_good", "Stock: in stock", "#3c9342"),
        color("color_products_stock_medium", "Stock: low", "#A77A06"),
        color("color_products_stock_bad", "Stock: out of stock", "#A70100"),
    ]},
    {"name": "Typography", "settings": [
        {"type": "font_picker", "id": "type_logo_font", "label": "Logo font", "default": "halant_n4"},
        transform("logo_text_transform", "Logo capitalization", "uppercase"),
        {"type": "font_picker", "id": "type_heading_font", "label": "Heading font", "default": "playfair_display_n7"},
        transform("heading_text_transform", "Heading capitalization", "uppercase"),
        {"type": "text", "id": "heading_custom_font_name", "label": "Custom heading font name", "default": "ITC Stepp"},
        {"type": "text", "id": "heading_custom_font_file", "label": "Custom heading font file (Content > Files)", "default": "LibreCaslonCondensed-Regular.otf"},
        {"type": "font_picker", "id": "type_body_font", "label": "Body font", "default": "instrument_sans_n4"},
        transform("button_text_transform", "Button capitalization", "uppercase"),
        transform("product_badge_text_transform", "Product badge capitalization", "uppercase"),
        transform("product_listing_title_text_transform", "Product card title capitalization", "uppercase"),
    ]},
    {"name": "Animations", "settings": [
        {"type": "checkbox", "id": "enable_animations", "label": "Reveal animations", "default": True},
        {"type": "checkbox", "id": "page_transition", "label": "Page transition", "default": True},
    ]},
    {"name": "Product cards", "settings": [
        {"type": "image_picker", "id": "card_promo_image", "label": "Promo badge image"},
        {"type": "text", "id": "card_promo_tag", "label": "Show the promo badge on products tagged", "default": "bras"},
        {"type": "text", "id": "card_promo_class", "label": "Promo badge CSS class", "default": "halloween-sale"},
        {"type": "checkbox", "id": "card_show_sold_out_badge", "label": "Show sold out badge", "default": False},
        {"type": "text", "id": "card_chip_option_name", "label": "Option shown as chips (lowercase)", "default": "size"},
        {"type": "header", "content": "Collection quick add popup"},
        {"type": "text", "id": "quickadd_badge", "label": "Badge", "default": "2 + 3 FREE"},
        {"type": "image_picker", "id": "quickadd_close_icon", "label": "Close icon"},
        {"type": "image_picker", "id": "quickadd_arrow_icon", "label": "Option list arrow"},
    ]},
    {"name": "Search", "settings": [
        {"type": "text", "id": "search_suggestions_heading", "label": "Suggestions heading", "default": "or shop our best sellers!"},
        {"type": "link_list", "id": "search_suggestions_menu", "label": "Suggested links (empty search)"},
        {"type": "text", "id": "popular_searches_heading", "label": "Popular searches heading", "default": "Popular Searches"},
        {"type": "link_list", "id": "popular_searches_menu", "label": "Popular searches"},
    ]},
    {"name": "Social media", "settings": [
        {"type": "text", "id": "social_facebook_link", "label": "Facebook"},
        {"type": "text", "id": "social_instagram_link", "label": "Instagram"},
        {"type": "text", "id": "social_pinterest_link", "label": "Pinterest"},
        {"type": "text", "id": "social_twitter_link", "label": "X (Twitter)"},
    ]},
    {"name": "Favicon", "settings": [
        {"type": "image_picker", "id": "favicon", "label": "Favicon (32 x 32)"},
    ]},
]
os.makedirs(os.path.join(ROOT, 'config'), exist_ok=True)
json.dump(schema, open(os.path.join(ROOT, 'config', 'settings_schema.json'), 'w', encoding='utf8', newline='\n'), indent=2, ensure_ascii=False)

data = {"current": {
    "favicon": "shopify://shop_images/Ontwerp_zonder_titel_6.png",
    "card_promo_image": "shopify://shop_images/blck-frday-b2g2-collection-banner.png",
    "quickadd_close_icon": "shopify://shop_images/streamline_delete-1-solid.png",
    "quickadd_arrow_icon": "shopify://shop_images/weui_arrow-filled.png",
    "search_suggestions_menu": "search-suggestions",
    "popular_searches_menu": "popular-searches",
    "social_facebook_link": "https://www.facebook.com/profile.php?id=61563394026013",
    "social_instagram_link": "https://www.instagram.com/getfitcherries/",
}, "presets": {"Default": {}}}
json.dump(data, open(os.path.join(ROOT, 'config', 'settings_data.json'), 'w', encoding='utf8', newline='\n'), indent=2, ensure_ascii=False)

locale = {
    "general": {
        "accessibility": {"skip_to_content": "Skip to content", "open_search": "Open search modal", "account": "Go to the account page",
                          "open_cart": "Open cart modal", "open_menu": "Open menu modal", "close_menu": "Close menu modal",
                          "previous": "Previous", "next": "Next", "close": "Close",
                          "carousel_previous": "Move to previous carousel slide", "carousel_next": "Move to next carousel slide"},
        "footer": {"copyright": "Copyright"},
        "newsletter": {"email": "Your email", "submit": "Subscribe", "success": "Thanks for subscribing"},
        "pagination": {"previous": "Previous page of results", "next": "Next page of results", "page": "Page {{ number }} of results",
                       "viewing": "You’re viewing {{ from }}-{{ to }} of {{ total }}"},
        "search": {"placeholder": "What are you looking for?", "submit": "Search", "clear": "Clear", "view_all": "View all results",
                   "suggestions": "Search suggestions", "products": "Products", "collections": "Collections", "pages": "Pages",
                   "title": "Search our site", "results_for_html": "{{ count }} results for “{{ terms }}”"},
        "404": {"title": "Page not found", "subtext": "The page you were looking for does not exist.", "link": "Continue shopping"},
        "password": {"label": "Password", "submit": "Enter"},
    },
    "products": {
        "product": {"regular_price": "Regular price", "from_price": "from {{ price }}", "percent_off": "{{ percent }}% off",
                    "quantity": "Quantity", "quantity_aria": "Product quantity", "quantity_error": "Quantity selected exceeds current stock",
                    "quick_add": "ADD +", "select_variants": "Select Variants", "add_to_bag": "ADD TO BAG", "add_to_cart": "Add to cart",
                    "adding_to_cart": "Adding product to your cart", "description": "Description", "sold_out": "Sold out",
                    "unavailable": "Unavailable", "unit_price": "Unit price", "unit_price_per": "per"},
        "bundle": {"choose": "Choose"},
    },
    "reviews": {"based_on": {"one": "Based on {{ count }} review", "other": "Based on {{ count }} reviews"},
                "from_count": "from {{ count }} reviews"},
    "collections": {
        "general": {"title": "Collections", "no_matches": "Sorry, there are no products in this collection."},
        "sorting": {"sort": "Sort"},
        "filters": {"filter": "Filter", "clear": "Clear", "clear_filters": "Clear filters", "clear_all": "Clear all", "done": "Done",
                    "from": "From", "to": "To", "selected_count": "{{ count }} selected",
                    "results_count": {"one": "{{ count }} Result", "other": "{{ count }} Results"}},
    },
    "cart": {"general": {"title": "Your cart", "product": "Product", "quantity": "Quantity", "total": "Total", "remove": "Remove",
                         "note": "Add order notes", "subtotal": "Subtotal", "taxes_and_shipping": "Shipping and taxes calculated at checkout",
                         "update": "Update cart", "checkout": "Checkout", "empty": "Your cart is empty",
                         "empty_text": "There are no items in your cart", "continue_shopping": "Continue shopping",
                         "cookies_required": "Enable cookies to use the shopping cart"}},
    "contact": {"form": {"post_success": "Thanks for contacting us. We'll get back to you as soon as possible.",
                         "recaptcha_html": "This site is protected by reCAPTCHA and the Google <a href='https://policies.google.com/privacy'>Privacy Policy</a> and <a href='https://policies.google.com/terms'>Terms of Service</a> apply."}},
    "blogs": {"article": {"back_to": "Back to {{ title }}"}},
    "store_availability": {"general": {"available_for_pick_up_at_html": "Pickup available at <strong>{{ location_name }}</strong>",
                                       "unavailable_for_pick_up_at_html": "Pickup currently unavailable at <strong>{{ location_name }}</strong>",
                                       "check_other_stores": "Check availability at other stores", "unavailable": "Unavailable"}},
    "gift_cards": {"issued": {"title": "Here's your {{ value }} gift card for {{ shop }}!", "subtext": "Your gift card",
                              "initial_value": "Initial value {{ value }}", "expired": "Expired", "expires_on": "Expires on {{ expires_on }}",
                              "redeem": "Use this code at checkout to redeem your gift card", "shop_link": "Start shopping",
                              "add_to_apple_wallet": "Add to Apple Wallet"}},
    "customer": {
        "login": {"title": "Login", "email": "Email", "password": "Password", "submit": "Sign in", "forgot_password": "Forgot your password?"},
        "recover_password": {"title": "Reset your password", "submit": "Submit", "success": "We've sent you an email with a link to update your password."},
        "register": {"title": "Create account", "first_name": "First name", "last_name": "Last name", "submit": "Create"},
        "account": {"title": "My account", "log_out": "Log out", "addresses": "Addresses", "orders": "Order history", "return": "Return to account details"},
        "orders": {"order": "Order", "date": "Date", "fulfillment": "Fulfillment", "total": "Total", "none": "You haven't placed any orders yet."},
        "order": {"title": "Order {{ name }}", "product": "Product", "quantity": "Quantity", "total": "Total", "subtotal": "Subtotal", "shipping_address": "Shipping address"},
        "addresses": {"title": "Your addresses", "delete": "Delete", "add_new": "Add a new address", "address1": "Address", "city": "City", "zip": "Postal code", "add": "Add address"},
        "activate_account": {"title": "Activate account", "password_confirm": "Confirm password", "submit": "Activate account"},
        "reset_password": {"title": "Reset account password", "submit": "Reset password"},
    },
}
os.makedirs(os.path.join(ROOT, 'locales'), exist_ok=True)
json.dump(locale, open(os.path.join(ROOT, 'locales', 'en.default.json'), 'w', encoding='utf8', newline='\n'), indent=2, ensure_ascii=False)
print('ok')
