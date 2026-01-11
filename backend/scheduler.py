from datetime import datetime, timedelta

def generate_schedule(topics, user_events, user_profile):
    schedule = []
    
    # Safety checks
    if not user_profile or not topics:
        return []

    # 1. QUEUE UP ALL TOPICS
    topics_queue = topics.copy()
    
    # Start form Today
    current_day_dt = datetime.now()
    
    # 2. SAFETY LIMIT (Set to 365 days instead of 7)
    # This prevents infinite loops if something goes wrong, but allows for long schedules.
    days_calculated = 0
    MAX_DAYS = 365 

    # --- MAIN LOOP: Keep going until NO topics are left ---
    while topics_queue and days_calculated < MAX_DAYS:
        day_str = current_day_dt.strftime("%Y-%m-%d")
        
        # --- A. DEFINE BUSY ZONES (Sleep, Meals, Custom Events) ---
        busy_zones = []

        # 1. Custom Events (User's Dentists, Chores, etc.)
        for event in user_events:
            # Simple logic: If event matches today (or is repeated)
            # For MVP: We assume events passed here are relevant to the timeline
            if event.day == "Today" and days_calculated == 0:
                e_start = datetime.strptime(f"{day_str} {event.time}", "%Y-%m-%d %H:%M")
                e_end = e_start + timedelta(minutes=event.duration)
                busy_zones.append((e_start, e_end))
                schedule.append({
                    "title": f"⚡ {event.name}",
                    "start": e_start.isoformat(),
                    "end": e_end.isoformat(),
                    "color": "#f59e0b"
                })

        # 2. Sleep (Crucial: Define the 'Active Day')
        sleep_start = datetime.strptime(f"{day_str} {user_profile.sleep_time}", "%Y-%m-%d %H:%M")
        # If sleep is past midnight (e.g., 23:00), it handles naturally. 
        # If sleep is early morning, logic needs adjustment, but standard 23:00 works here.
        
        # 3. Meals
        for m_time in user_profile.meal_times:
            m_s = datetime.strptime(f"{day_str} {m_time}", "%Y-%m-%d %H:%M")
            busy_zones.append((m_s, m_s + timedelta(minutes=45)))
            schedule.append({
                "title": "🍴 Meal", 
                "start": m_s.isoformat(), 
                "end": (m_s + timedelta(minutes=45)).isoformat(), 
                "color": "#10b981"
            })

        # Sort busy zones to find free slots easier
        busy_zones.sort(key=lambda x: x[0])

        # --- B. STUDY ALLOCATION LOGIC ---
        
        # User's preferred Study Start/End
        daily_start = datetime.strptime(f"{day_str} {user_profile.study_start}", "%Y-%m-%d %H:%M")
        daily_end = datetime.strptime(f"{day_str} {user_profile.study_end}", "%Y-%m-%d %H:%M")
        
        current_time_pointer = daily_start
        
        # While we have time left in THIS day AND topics left in queue
        while current_time_pointer < daily_end and topics_queue:
            
            # 1. Get the next topic and its SPECIFIC duration (Difficulty based)
            next_topic = topics_queue[0] 
            
            # Use the AI's estimated minutes, or default to profile session duration
            required_duration = next_topic.get('estimated_minutes', user_profile.session_duration)
            
            potential_start = current_time_pointer
            potential_end = potential_start + timedelta(minutes=required_duration)

            # 2. Check for Collisions
            collision = False
            for b_start, b_end in busy_zones:
                # If our desired slot overlaps with a busy zone
                if (potential_start < b_end) and (potential_end > b_start):
                    # Fast forward to the end of the busy zone
                    current_time_pointer = b_end
                    collision = True
                    break
            
            if collision:
                continue # Try again at the new current_time_pointer

            # 3. Check if it fits before Bedtime / Study End
            if potential_end > daily_end:
                # Does not fit today. Stop processing today.
                break 

            # 4. Success! Book it.
            confirmed_topic = topics_queue.pop(0) # Actually remove from queue now
            
            schedule.append({
                "title": f"📚 {confirmed_topic['topic']}",
                "start": potential_start.isoformat(),
                "end": potential_end.isoformat(),
                "color": "#4f46e5",
                "extendedProps": {
                    "difficulty": confirmed_topic.get('difficulty'),
                    "rationale": confirmed_topic.get('rationale')
                }
            })
            
            # Add a 10-minute micro-break after every session
            current_time_pointer = potential_end + timedelta(minutes=10)

        # --- C. PREPARE FOR NEXT DAY ---
        current_day_dt += timedelta(days=1)
        days_calculated += 1

    if topics_queue:
        print(f"⚠️ Warning: Syllabus too long! {len(topics_queue)} topics left after 365 days.")

    return schedule