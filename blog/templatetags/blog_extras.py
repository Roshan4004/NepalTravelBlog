import html
import re

from django import template

register = template.Library()


@register.filter
def photo(url, width):
    """Ask Cloudinary for a smaller, compressed copy of the picture."""
    url = (url or '').replace('http://res.cloudinary.com', 'https://res.cloudinary.com')
    if 'res.cloudinary.com' not in url:
        return url
    return url.replace('/image/upload/', f'/image/upload/f_auto,q_auto,c_limit,w_{width}/', 1)


@register.filter
def clean_title(title):
    # some posts were saved with markdown stars around the title
    return title.replace('*', '').strip()


@register.filter
def excerpt(content):
    text = re.sub(r'<[^>]*>', ' ', content)
    return ' '.join(html.unescape(text).split())
