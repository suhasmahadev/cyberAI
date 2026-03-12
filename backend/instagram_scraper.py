import instaloader
import logging
import re
from typing import List
from playwright.async_api import async_playwright

logger = logging.getLogger(__name__)

def extract_shortcode(url: str) -> str:
    """
    Extracts the Instagram shortcode from a post URL.
    Input: https://www.instagram.com/p/CwZ2C02s4vU/
    Output: CwZ2C02s4vU
    """
    url = url.split("?")[0]
    match = re.search(r'/(?:p|reel|tv)/([^/]+)', url)
    if match:
        return match.group(1)
    
    raise ValueError(f"Invalid Instagram URL format: {url}")

def fetch_comments_instaloader(shortcode: str) -> List[str]:
    """
    Primary method: Extracts comments using Instaloader.
    """
    L = instaloader.Instaloader(
        download_pictures=False,
        download_videos=False,
        download_video_thumbnails=False,
        save_metadata=False
    )
    
    post = instaloader.Post.from_shortcode(L.context, shortcode)
    comments = []
    
    for comment in post.get_comments():
         comments.append(comment.text)
         
    return comments

async def fetch_comments_playwright(url: str) -> List[str]:
    """
    Fallback method: Extracts comments using Playwright headless browser.
    """
    comments = []
    
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                viewport={"width": 1280, "height": 800},
                user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
            page = await context.new_page()
            
            await page.goto(url, wait_until="networkidle", timeout=30000)
            await page.wait_for_timeout(3000)
            
            # Simple scrolling to load a few comments (adjust loop/timeout logic in production)
            for _ in range(3):
                 await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                 await page.wait_for_timeout(1000)
            
            # Extract common elements that match Instagram text nodes. 
            # In a real scenario, this exact DOM selector requires regular updates.
            comment_elements = await page.query_selector_all('div[role="button"] + span[dir="auto"], span > span[dir="auto"]')
            
            for el in comment_elements:
                text = await el.inner_text()
                if text and len(text.strip()) > 1:
                    comments.append(text.strip())
            
            await browser.close()
            
    except Exception as e:
        logger.error(f"Playwright scraping failed: {e}")
        
    return comments

async def fetch_instagram_comments(url: str) -> List[str]:
    """
    Master function handling the fetching pipeline for Instagram Comments.
    """
    logger.info(f"Received URL: {url}")
    
    try:
        shortcode = extract_shortcode(url)
        logger.info(f"Extracted shortcode: {shortcode}")
    except ValueError as ve:
        logger.error(str(ve))
        raise

    # 1. Primary: Instaloader
    try:
        comments = fetch_comments_instaloader(shortcode)
        logger.info(f"Instaloader successfully extracted {len(comments)} comments.")
        return comments
    except Exception as e:
        logger.warning(f"Instaloader failed for {shortcode}. Error: {e}")
        logger.info(f"Activating Playwright fallback for {url}")

    # 2. Fallback: Playwright
    try:
        fallback_comments = await fetch_comments_playwright(url)
        logger.info(f"Playwright extracted {len(fallback_comments)} comments.")
        
        if not fallback_comments:
            logger.warning(f"No comments extracted. Post may be private or comments disabled.")
            
        return fallback_comments
    except Exception as e:
        logger.error(f"Playwright completely failed: {e}")
        return []
