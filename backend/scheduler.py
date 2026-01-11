from datetime import datetime, timedelta

def generate_schedule(topics, user_events, user_profile):
    schedule = []
    
    if not user_profile or not topics:
        return []

    topics_queue = topics.copy()
    current_day_dt = datetime.now()
    
    days_calculated = 0
    MAX_DAYS = 60 # Look ahead 2 months

    while topics_queue and days_calculated < MAX_DAYS:
        day_str = current_day_dt.strftime("%Y-%m-%d")
        
        # --- A. BUSY ZONES ---
        busy_zones = []

        # 1. Custom Events (Specific Date Match)
        for event in user_events:
            # Check if the event belongs to THIS specific day in the loop
            if event.date == day_str:
                e_start = datetime.strptime(f"{day_str} {event.time}", "%Y-%m-%d %H:%M")
                e_end = e_start + timedelta(minutes=event.duration)
                busy_zones.append((e_start, e_end))
                
                schedule.append({
                    "title": f"⚡ {event.name}",
                    "start": e_start.isoformat(),
                    "end": e_end.isoformat(),
                    "color": "#f59e0b" # Amber for custom events
                })

         # 2. Sleep & Wake Up (NEW VISUALS)
        # Sleep Logic
        sleep_s = datetime.strptime(f"{day_str} {user_profile.sleep_time}", "%Y-%m-%d %H:%M")
        sleep_end = sleep_s + timedelta(hours=8)
        busy_zones.append((sleep_s, sleep_end))
        
        # Add Sleep Block to Calendar
        schedule.append({
            "title": "😴 Sleep",
            "start": sleep_s.isoformat(),
            "end": sleep_end.isoformat(),
            "color": "#334155" # Dark Grey
        })

        # Add Wake Up Marker (From Profile)
        wake_s = datetime.strptime(f"{day_str} {user_profile.wake_time}", "%Y-%m-%d %H:%M")
        schedule.append({
            "title": "☀️ Wake Up",
            "start": wake_s.isoformat(),
            "end": (wake_s + timedelta(minutes=30)).isoformat(),
            "color": "#ca8a04" # Dark Yellow
        })
        
        # 3. Meals (Smart Naming)
        for m_time in user_profile.meal_times:
            m_s = datetime.strptime(f"{day_str} {m_time}", "%Y-%m-%d %H:%M")
            
            # Determine Meal Name based on hour
            hour = m_s.hour
            if hour < 11: meal_name = "🥞 Breakfast"
            elif 11 <= hour < 16: meal_name = "🥗 Lunch"
            else: meal_name = "🍲 Dinner"

            busy_zones.append((m_s, m_s + timedelta(minutes=45)))
            schedule.append({
                "title": meal_name, 
                "start": m_s.isoformat(), 
                "end": (m_s + timedelta(minutes=45)).isoformat(), 
                "color": "#10b981" # Emerald
            })

        # Sort busy zones
        busy_zones.sort(key=lambda x: x[0])

        # --- B. FILL GAPS WITH STUDY ---
        daily_start = datetime.strptime(f"{day_str} {user_profile.study_start}", "%Y-%m-%d %H:%M")
        daily_end = datetime.strptime(f"{day_str} {user_profile.study_end}", "%Y-%m-%d %H:%M")
        
        current_time_pointer = daily_start
        
        while current_time_pointer < daily_end and topics_queue:
            next_topic = topics_queue[0] 
            required_duration = next_topic.get('estimated_minutes', user_profile.session_duration)
            
            potential_start = current_time_pointer
            potential_end = potential_start + timedelta(minutes=required_duration)

            # Check Collisions
            collision = False
            for b_start, b_end in busy_zones:
                # Overlap logic
                if (potential_start < b_end) and (potential_end > b_start):
                    current_time_pointer = b_end
                    collision = True
                    break
            
            if collision: continue

            if potential_end > daily_end: break 

            # Book it
            confirmed_topic = topics_queue.pop(0)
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
            
            current_time_pointer = potential_end + timedelta(minutes=10)

        current_day_dt += timedelta(days=1)
        days_calculated += 1

    return schedule