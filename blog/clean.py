import nh3

# what the story editor can produce, everything else is removed
TAGS = nh3.ALLOWED_TAGS | {'font'}

ATTRIBUTES = {
    **nh3.ALLOWED_ATTRIBUTES,
    '*': {'style'},
    'a': {'href', 'target'},
    'font': {'color', 'face', 'size'},
}

STYLES = {
    'color', 'background-color', 'font-family', 'font-size', 'font-weight', 'font-style',
    'text-align', 'text-decoration', 'line-height', 'margin-left', 'width', 'height', 'float',
}


def clean_html(content):
    return nh3.clean(content or '', tags=TAGS, attributes=ATTRIBUTES, filter_style_properties=STYLES)
