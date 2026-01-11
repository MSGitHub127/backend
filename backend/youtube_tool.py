from youtube_search import YoutubeSearch

def find_study_video(topic):
    """
    Searches YouTube for the best tutorial on a specific topic.
    Returns the title and URL of the first result.
    """
    try:
        # We append "tutorial" to ensure we get educational content
        query = f"{topic} tutorial"
        
        # Search for 1 result
        results = YoutubeSearch(query, max_results=1).to_dict()
        
        if results:
            video = results[0]
            return {
                "title": video['title'],
                "url": f"https://www.youtube.com/watch?v={video['id']}"
            }
    except Exception as e:
        print(f"⚠️ YouTube Agent failed for '{topic}': {e}")
    
    return None