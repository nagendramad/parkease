import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, DollarSign, Car, Search, Filter, Bell, User, CreditCard, ChevronRight, Star, X, QrCode, MapPinned, Zap, TrendingUp, Users, Settings, Plus } from 'lucide-react';

const ParkEaseApp = () => {
  const [activeTab, setActiveTab] = useState('map');
  const [selectedParking, setSelectedParking] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingDetails, setBookingDetails] = useState({ duration: 2 });
  const [myBookings, setMyBookings] = useState([]);
  const [notifications, setNotifications] = useState([
    { id: 1, message: "Your parking expires in 30 minutes", time: "5 min ago", read: false }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQR, setShowQR] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(null);
  const [userReview, setUserReview] = useState({ rating: 5, comment: '' });
  const [isAdmin, setIsAdmin] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [scannerMode, setScannerMode] = useState('entry');
  const [aiProcessing, setAiProcessing] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');

  const [parkingSpots, setParkingSpots] = useState([
    {
      id: 1,
      name: "Inorbit Mall Parking",
      address: "HITEC City, Hyderabad",
      distance: 0.8,
      availableSpots: 45,
      totalSpots: 200,
      pricePerHour: 40,
      rating: 4.5,
      reviews: 342,
      lat: 17.4326,
      lng: 78.3889,
      features: ['Covered', 'EV Charging', 'Security'],
      iotSensorId: 'IOT-001',
      lastUpdated: new Date()
    },
    {
      id: 2,
      name: "GVK One Mall Parking",
      address: "Banjara Hills, Hyderabad",
      distance: 1.2,
      availableSpots: 12,
      totalSpots: 150,
      pricePerHour: 50,
      rating: 4.3,
      reviews: 256,
      lat: 17.4239,
      lng: 78.4738,
      features: ['Covered', 'Valet', 'Security'],
      iotSensorId: 'IOT-002',
      lastUpdated: new Date()
    }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setParkingSpots(prev => prev.map(spot => ({
        ...spot,
        availableSpots: Math.max(0, spot.availableSpots + (Math.random() > 0.5 ? 1 : -1)),
        lastUpdated: new Date()
      })));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const getAvailabilityColor = (available, total) => {
    const percentage = (available / total) * 100;
    if (percentage > 30) return 'bg-green-500';
    if (percentage > 10) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const processPayment = () => {
    const booking = {
      id: Date.now(),
      parking: selectedParking,
      duration: bookingDetails.duration,
      totalCost: selectedParking.pricePerHour * bookingDetails.duration,
      spotNumber: 'A' + Math.floor(Math.random() * 100),
      qrCode: `PARKEASE-${Date.now()}`,
      expiryTime: new Date(Date.now() + bookingDetails.duration * 3600000).toLocaleTimeString(),
      paymentId: 'PAY-' + Math.random().toString(36).substr(2, 9),
      entryTime: null,
      exitTime: null,
      finalAmount: null,
      paymentStatus: 'pending'
    };
    setMyBookings([booking, ...myBookings]);
    setSelectedParking(null);
    setActiveTab('bookings');
  };

  const simulateAIQRScan = (bookingId, mode) => {
    setAiProcessing(true);
    setAiMessage('AI analyzing QR code...');
    setTimeout(() => {
      setAiMessage('Verifying booking details with AI...');
      setTimeout(() => {
        if (mode === 'entry') {
          setAiMessage('✓ Entry authorized! Gate opening...');
          setMyBookings(prev => prev.map(b => 
            b.id === bookingId ? {...b, entryTime: new Date().toLocaleTimeString()} : b
          ));
        } else {
          const booking = myBookings.find(b => b.id === bookingId);
          const actualDuration = Math.random() > 0.5 ? booking.duration : booking.duration + 1;
          const finalAmount = booking.parking.pricePerHour * actualDuration;
          setAiMessage('AI calculating parking duration & charges...');
          setTimeout(() => {
            setAiMessage(`Total: ₹${finalAmount}. Processing payment via ${paymentMethod.toUpperCase()}...`);
            setTimeout(() => {
              setMyBookings(prev => prev.map(b => 
                b.id === bookingId ? {
                  ...b, 
                  exitTime: new Date().toLocaleTimeString(),
                  finalAmount: finalAmount,
                  paymentStatus: 'completed',
                  actualDuration: actualDuration
                } : b
              ));
              setAiMessage('✓ Payment successful! Gate opening...');
              setTimeout(() => {
                setShowQRScanner(false);
                setAiProcessing(false);
                setAiMessage('');
                setNotifications(prev => [{
                  id: Date.now(),
                  message: `Payment of ₹${finalAmount} completed via ${paymentMethod.toUpperCase()}`,
                  time: "Just now",
                  read: false
                }, ...prev]);
              }, 2000);
            }, 1500);
          }, 1500);
        }
        if (mode === 'entry') {
          setTimeout(() => {
            setShowQRScanner(false);
            setAiProcessing(false);
            setAiMessage('');
          }, 2000);
        }
      }, 1500);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Car className="w-8 h-8" />
            <h1 className="text-2xl font-bold">ParkEase</h1>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Bell className="w-6 h-6 cursor-pointer" onClick={() => setShowNotifications(!showNotifications)} />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </div>
            <User className="w-6 h-6 cursor-pointer" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-3 flex items-center gap-2">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 outline-none text-gray-800"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto pb-20">
        {isAdmin ? (
          <div className="p-4 space-y-4">
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl p-6">
              <h2 className="text-2xl font-bold mb-2">Admin Dashboard</h2>
              <p className="text-sm opacity-90">Manage parking facilities</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-4 shadow-md">
                <Users className="w-8 h-8 text-blue-600 mb-2" />
                <p className="text-2xl font-bold">1,247</p>
                <p className="text-sm text-gray-600">Bookings</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-md">
                <DollarSign className="w-8 h-8 text-green-600 mb-2" />
                <p className="text-2xl font-bold">89K</p>
                <p className="text-sm text-gray-600">Revenue</p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-4 shadow-md">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                Live IoT Sensors
              </h3>
              {parkingSpots.map(spot => (
                <div key={spot.id} className="p-3 bg-gray-50 rounded-lg mb-2">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold text-sm">{spot.name}</p>
                      <p className="text-xs text-gray-500">Sensor: {spot.iotSensorId}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{spot.availableSpots}/{spot.totalSpots}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'map' && (
              <div>
                <div className="relative h-64 bg-gradient-to-br from-blue-100 to-green-100">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <MapPinned className="w-12 h-12 text-blue-600 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 font-semibold">Google Maps Integration</p>
                      <p className="text-xs text-gray-500">Real-time GPS navigation</p>
                    </div>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <h2 className="text-lg font-bold text-gray-800">Available Parking</h2>
                  {parkingSpots.map((spot) => (
                    <div
                      key={spot.id}
                      onClick={() => setSelectedParking(spot)}
                      className="bg-white rounded-xl p-4 shadow-md cursor-pointer"
                    >
                      <div className="flex justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-gray-800">{spot.name}</h3>
                          <p className="text-sm text-gray-500">{spot.address}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-semibold">{spot.rating}</span>
                        </div>
                      </div>
                      <div className="flex gap-4 mb-2">
                        <span className="text-sm text-gray-600">{spot.distance} km</span>
                        <span className="text-sm text-green-600">{spot.pricePerHour}/hr</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${getAvailabilityColor(spot.availableSpots, spot.totalSpots)}`}></div>
                        <span className="text-sm font-semibold">{spot.availableSpots} spots</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'bookings' && (
              <div className="p-4">
                <h2 className="text-lg font-bold mb-4">My Bookings</h2>
                {myBookings.length === 0 ? (
                  <div className="text-center py-12">
                    <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No active bookings</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myBookings.map((booking) => (
                      <div key={booking.id} className="bg-white rounded-xl p-4 shadow-md">
                        <h3 className="font-bold">{booking.parking.name}</h3>
                        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-gray-500">Spot</p>
                            <p className="font-bold">{booking.spotNumber}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Cost</p>
                            <p className="font-bold text-green-600">{booking.totalCost}</p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3">
                          <button 
                            onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${booking.parking.lat},${booking.parking.lng}`, '_blank')}
                            className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold"
                          >
                            Navigate
                          </button>
                          <button
                            onClick={() => setShowQR(booking)}
                            className="flex-1 bg-purple-600 text-white py-2 rounded-lg text-sm font-semibold"
                          >
                            QR Code
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {activeTab === 'profile' && (
              <div className="p-4">
                <div className="bg-white rounded-xl p-6 shadow-md">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold">John Doe</h3>
                      <p className="text-sm text-gray-500">john@email.com</p>
                      <button 
                        onClick={() => setIsAdmin(!isAdmin)}
                        className="text-xs text-blue-600 mt-1"
                      >
                        {isAdmin ? 'User View' : 'Admin View'}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                      <span>Payment Methods</span>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="flex justify-between p-3 bg-gray-50 rounded-lg">
                      <span>My Vehicles</span>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t flex">
        <button
          onClick={() => setActiveTab('map')}
          className={`flex-1 py-3 flex flex-col items-center ${activeTab === 'map' ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <MapPin className="w-6 h-6" />
          <span className="text-xs">Find</span>
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`flex-1 py-3 flex flex-col items-center ${activeTab === 'bookings' ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <Clock className="w-6 h-6" />
          <span className="text-xs">Bookings</span>
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-3 flex flex-col items-center ${activeTab === 'profile' ? 'text-blue-600' : 'text-gray-400'}`}
        >
          <User className="w-6 h-6" />
          <span className="text-xs">Profile</span>
        </button>
      </div>
      {selectedParking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div className="bg-white rounded-t-3xl w-full p-6 max-w-md mx-auto">
            <div className="flex justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold">{selectedParking.name}</h3>
                <p className="text-sm text-gray-500">{selectedParking.address}</p>
              </div>
              <button onClick={() => setSelectedParking(null)}>
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Duration (hours)</label>
              <input
                type="range"
                min="1"
                max="12"
                value={bookingDetails.duration}
                onChange={(e) => setBookingDetails({duration: parseInt(e.target.value)})}
                className="w-full"
              />
              <p className="text-center font-bold text-blue-600">{bookingDetails.duration}h</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <div className="flex justify-between">
                <span className="font-semibold">Total Cost</span>
                <span className="text-2xl font-bold text-blue-600">
                  {selectedParking.pricePerHour * bookingDetails.duration}
                </span>
              </div>
            </div>
            <button
              onClick={processPayment}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold"
            >
              Book Now
            </button>
          </div>
        </div>
      )}
      {showQR && !showQRScanner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4">
            <div className="text-center">
              <h3 className="text-xl font-bold mb-4">Parking QR Code</h3>
              <div className="bg-gray-100 p-8 rounded-xl mb-4">
                <QrCode className="w-32 h-32 mx-auto text-gray-800" />
              </div>
              <p className="text-sm text-gray-600 mb-2">Scan at parking gate</p>
              <p className="text-xs font-mono bg-gray-100 p-2 rounded mb-4">{showQR.qrCode}</p>
              <div className="bg-blue-50 p-3 rounded-lg mb-4 text-left">
                <p className="text-xs font-semibold text-blue-900 mb-2">AI-Powered Features:</p>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• Automatic entry authorization</li>
                  <li>• Smart duration calculation</li>
                  <li>• Real-time payment processing</li>
                  <li>• Contactless barrier control</li>
                </ul>
              </div>
              <button
                onClick={() => setShowQR(null)}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      {showQRScanner && showQR && (
        <div className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4 w-full">
            <div className="text-center">
              <h3 className="text-xl font-bold mb-2">
                {scannerMode === 'entry' ? '🚪 Entry Scanner' : '💳 Exit & Payment Scanner'}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {scannerMode === 'entry' ? 'AI verifying your booking...' : 'AI processing payment...'}
              </p>
              <div className="relative bg-gradient-to-br from-blue-100 to-purple-100 p-8 rounded-xl mb-4">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 border-4 border-blue-600 rounded-lg animate-pulse"></div>
                </div>
                <QrCode className="w-32 h-32 mx-auto text-blue-600 relative z-10" />
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 border-t-4 border-blue-600 rounded-full animate-spin"></div>
              </div>
              {scannerMode === 'exit' && !aiProcessing && (
                <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-semibold mb-3">Select Payment Method:</p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setPaymentMethod('upi')}
                      className={`py-2 px-3 rounded-lg text-sm font-semibold ${
                        paymentMethod === 'upi' ? 'bg-blue-600 text-white' : 'bg-white border'
                      }`}
                    >
                      UPI
                    </button>
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`py-2 px-3 rounded-lg text-sm font-semibold ${
                        paymentMethod === 'card' ? 'bg-blue-600 text-white' : 'bg-white border'
                      }`}
                    >
                      Card
                    </button>
                    <button
                      onClick={() => setPaymentMethod('wallet')}
                      className={`py-2 px-3 rounded-lg text-sm font-semibold ${
                        paymentMethod === 'wallet' ? 'bg-blue-600 text-white' : 'bg-white border'
                      }`}
                    >
                      Wallet
                    </button>
                  </div>
                </div>
              )}
              {aiProcessing && (
                <div className="mb-4 bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                  </div>
                  <p className="text-sm font-semibold text-blue-900">{aiMessage}</p>
                </div>
              )}
              <div className="flex gap-2">
                {!aiProcessing && (
                  <>
                    <button
                      onClick={() => {
                        setShowQRScanner(false);
                        setShowQR(null);
                      }}
                      className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => simulateAIQRScan(showQR.id, scannerMode)}
                      className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold"
                    >
                      Scan QR
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {showReviewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4 w-full">
            <h3 className="text-xl font-bold mb-4">Rate Your Experience</h3>
            <div className="flex justify-center gap-2 mb-4">
              {[1,2,3,4,5].map(rating => (
                <Star
                  key={rating}
                  className={`w-8 h-8 cursor-pointer ${rating <= userReview.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-300'}`}
                  onClick={() => setUserReview({...userReview, rating})}
                />
              ))}
            </div>
            <textarea
              placeholder="Share your experience..."
              value={userReview.comment}
              onChange={(e) => setUserReview({...userReview, comment: e.target.value})}
              className="w-full border rounded-lg p-3 mb-4"
              rows="4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowReviewModal(null)}
                className="flex-1 bg-gray-200 py-3 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowReviewModal(null);
                  setNotifications(prev => [{id: Date.now(), message: "Review submitted!", time: "Just now", read: false}, ...prev]);
                }}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParkEaseApp;


