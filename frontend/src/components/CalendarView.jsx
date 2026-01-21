import React, { useState, useEffect } from 'react';
import { RefreshCw, Calendar as CalendarIcon, MapPin, Clock } from 'lucide-react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { getCalendarEvents } from '../services/api';
import './CalendarView.css';

const CalendarView = () => {
  const [events, setEvents] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setIsRefreshing(true);
      setError(null);

      const data = await getCalendarEvents();
      
      setStats(data.stats);
      setProperties(data.properties || []);
      
      // Format events for FullCalendar
      const formattedEvents = data.events.map(event => ({
        id: event.id,
        title: event.summary,
        start: event.startDate,
        end: event.endDate,
        allDay: event.allDay,
        extendedProps: {
          propertyId: event.property.id,
          propertyName: event.property.name,
          propertyAddress: event.property.address,
          description: event.description,
          location: event.location
        },
        backgroundColor: getPropertyColor(event.property.id),
        borderColor: getPropertyColor(event.property.id)
      }));
      
      setEvents(formattedEvents);

    } catch (err) {
      setError(err.message || 'Failed to load calendar');
      console.error('Error fetching calendar data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const getPropertyColor = (propertyId) => {
    const colors = [
      '#0ea5e9', 
      '#10b981', 
      '#f59e0b', 
      '#8b5cf6', 
      '#ec4899', 
      '#06b6d4', 
    ];
    return colors[propertyId % colors.length];
  };

  const handleEventClick = (info) => {
    const event = info.event;
    const props = event.extendedProps;
    
    setSelectedEvent({
      title: event.title,
      propertyName: props.propertyName,
      propertyAddress: props.propertyAddress,
      start: event.start,
      description: props.description,
      color: event.backgroundColor
    });
  };

  const closeModal = () => {
    setSelectedEvent(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading calendar...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h3>Failed to Load Calendar</h3>
        <p>{error}</p>
        <button onClick={fetchData} className="btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="calendar-container">
      {/* Header */}
      <div className="header">
        <div className="header-left">
          <div className="icon-wrapper">
            <CalendarIcon size={32} />
          </div>
          <div>
            <h1>RoomOps Calendar Sync Demo</h1>
            <p className="subtitle">Automated cleaning schedule generation</p>
          </div>
        </div>
        <button 
          onClick={fetchData} 
          className="btn-refresh"
          disabled={isRefreshing}
        >
          <RefreshCw size={18} className={isRefreshing ? 'spinning' : ''} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#0ea5e9' }}>
              <CalendarIcon size={20} />
            </div>
            <div>
              <p className="stat-label">Total Events</p>
              <p className="stat-value">{stats.totalEvents}</p>
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#10b981' }}>
              <MapPin size={20} />
            </div>
            <div>
              <p className="stat-label">Properties</p>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: stats.failed > 0 ? '#ef4444' : '#10b981' }}>
              <Clock size={20} />
            </div>
            <div>
              <p className="stat-label">Sync Status</p>
              <p className="stat-value">{stats.successful}/{stats.total}</p>
            </div>
          </div>
        </div>
      )}

      {/* Properties Legend */}
      {properties.length > 0 && (
        <div className="properties-legend">
          <h3>Properties</h3>
          <div className="legend-items">
            {properties.map(property => (
              <div key={property.id} className="legend-item">
                <div 
                  className="legend-color" 
                  style={{ backgroundColor: getPropertyColor(property.id) }}
                />
                <span>{property.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar */}
      <div className="calendar-card">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin, listPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,listMonth'
          }}
          events={events}
          eventClick={handleEventClick}
          height="auto"
          nowIndicator={true}
          dayMaxEvents={3}
        />
      </div>

      {/* Event Details Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div 
              className="modal-header"
              style={{ borderLeft: `4px solid ${selectedEvent.color}` }}
            >
              <h3>{selectedEvent.title}</h3>
              <button onClick={closeModal} className="close-btn">×</button>
            </div>

            <div className="modal-body">
              <div className="detail-row">
                <MapPin size={18} style={{ color: selectedEvent.color }} />
                <div>
                  <p className="detail-label">Property</p>
                  <p className="detail-value">{selectedEvent.propertyName}</p>
                  {selectedEvent.propertyAddress && (
                    <p className="detail-subtext">{selectedEvent.propertyAddress}</p>
                  )}
                </div>
              </div>

              <div className="detail-row">
                <Clock size={18} style={{ color: '#10b981' }} />
                <div>
                  <p className="detail-label">Date</p>
                  <p className="detail-value">
                    {selectedEvent.start.toLocaleDateString('en-GB', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {selectedEvent.description && (
                <div className="detail-row">
                  <CalendarIcon size={18} style={{ color: '#64748b' }} />
                  <div>
                    <p className="detail-label">Details</p>
                    <p className="detail-value">{selectedEvent.description}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;