// routes/reportRoutes.js
const express = require("express");
const PDFDocument = require("pdfkit");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const Attendance = require("../models/Attendance"); // Add Attendance model
const User = require("../models/User");
const protect = require("../middleware/authMiddleware"); // Fixed import
const router = express.Router();

// Generate event report
router.get("/event/:eventId/report", protect, async (req, res) => {
  try {
    const { eventId } = req.params;
    
    // Fetch event with organizer details
    const event = await Event.findById(eventId).populate("createdBy", "name email");
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    
    // Verify the requester is the organizer or admin
    if (event.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }
    
    // Fetch participants
    const registrations = await Registration.find({ event: eventId })
      .populate("user", "name email")
      .sort({ createdAt: 1 });
    
    // Set PDF headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_report.pdf"`);
    
    // Create PDF document with enhanced formatting
    const doc = new PDFDocument({ 
      margin: 60,
      size: 'A4',
      layout: 'portrait'
    });
    
    doc.pipe(res);
    
    // Enhanced header with better styling
    doc.fontSize(24)
       .fillColor('#1a365d')
       .font('Helvetica-Bold')
       .text('Campus Event Management System', { align: 'center' })
       .moveDown(0.3);
       
    doc.fontSize(18)
       .fillColor('#2563eb')
       .text('Event Completion Report', { align: 'center' })
       .moveDown(0.8);
    
    // Enhanced decorative line with gradient effect
    doc.strokeColor('#e2e8f0')
       .lineWidth(2)
       .moveTo(60, doc.y)
       .lineTo(535, doc.y)
       .stroke()
       .moveDown(1.5);
    
    // Event Information Section with enhanced styling
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#f8fafc', '#e2e8f0');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Event Information', 70, doc.y - 22)
       .moveDown(1.2);
    
    doc.fontSize(12)
       .fillColor('#374151')
       .font('Helvetica');
    
    const eventInfo = [
      ['Event Name:', event.title],
      ['Description:', event.description || 'No description provided'],
      ['Date:', new Date(event.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })],
      ['Time:', event.time || 'Not specified'],
      ['Venue:', event.location || 'Not specified'],
      ['Category:', event.category || 'Uncategorized'],
      ['Status:', event.status || 'Completed']
    ];
    
    eventInfo.forEach(([label, value], index) => {
      const yPosition = doc.y;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(60, yPosition - 3, 475, 20)
           .fill('#f9fafb');
      }
      
      doc.fillColor('#6b7280')
         .font('Helvetica-Bold')
         .text(label, 70, yPosition, { continued: true, width: 140 })
         .fillColor('#1f2937')
         .font('Helvetica')
         .text(` ${value}`, { width: 350 })
         .moveDown(0.4);
    });
    
    doc.moveDown(1.5);
    
    // Organizer Information Section with enhanced styling
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#f0f9ff', '#bfdbfe');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Organizer Information', 70, doc.y - 22)
       .moveDown(1.2);
    
    doc.fontSize(12)
       .font('Helvetica');
    
    const organizerInfo = [
      ['Organizer Name:', event.createdBy?.name || 'Unknown'],
      ['Email:', event.createdBy?.email || 'Not available'],
      ['Event Created:', new Date(event.createdAt).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })]
    ];
    
    organizerInfo.forEach(([label, value], index) => {
      const yPosition = doc.y;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(60, yPosition - 3, 475, 20)
           .fill('#f0f9ff');
      }
      
      doc.fillColor('#6b7280')
         .font('Helvetica-Bold')
         .text(label, 70, yPosition, { continued: true, width: 140 })
         .fillColor('#1f2937')
         .font('Helvetica')
         .text(` ${value}`, { width: 350 })
         .moveDown(0.4);
    });
    
    doc.moveDown(1.5);
    
    // Participants Section with enhanced table styling
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#ecfdf5', '#86efac');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text(`Participants Summary (${registrations.length} registered)`, 70, doc.y - 22)
       .moveDown(1.2);
    
    if (registrations.length === 0) {
      doc.fontSize(12)
         .fillColor('#6b7280')
         .font('Helvetica')
         .text('No participants have registered for this event yet.', 70)
         .moveDown(1.5);
    } else {
      // Enhanced participants table
      doc.fontSize(11)
         .fillColor('#374151');
      
      const startY = doc.y;
      const rowHeight = 30;
      const tableWidth = 475;
      
      // Table headers with enhanced styling
      doc.rect(60, startY, tableWidth, rowHeight)
         .fillAndStroke('#1f2937', '#374151');
      
      doc.fillColor('#ffffff')
         .fontSize(11)
         .font('Helvetica-Bold')
         .text('S.No.', 70, startY + 10, { width: 50, align: 'center' })
         .text('Participant Name', 120, startY + 10, { width: 150, align: 'left' })
         .text('Email Address', 270, startY + 10, { width: 170, align: 'left' })
         .text('Registration Date', 440, startY + 10, { width: 95, align: 'center' });
      
      let currentY = startY + rowHeight;
      
      // Participants data with enhanced formatting
      registrations.forEach((registration, index) => {
        // Check if we need a new page
        if (currentY > 700) {
          doc.addPage({ margin: 60 });
          currentY = 60;
          
          // Repeat header on new page
          doc.rect(60, currentY, tableWidth, rowHeight)
             .fillAndStroke('#1f2937', '#374151');
          
          doc.fillColor('#ffffff')
             .fontSize(11)
             .font('Helvetica-Bold')
             .text('S.No.', 70, currentY + 10, { width: 50, align: 'center' })
             .text('Participant Name', 120, currentY + 10, { width: 150, align: 'left' })
             .text('Email Address', 270, currentY + 10, { width: 170, align: 'left' })
             .text('Registration Date', 440, currentY + 10, { width: 95, align: 'center' });
          
          currentY += rowHeight;
        }
        
        const isEven = index % 2 === 0;
        
        // Enhanced row background with border
        doc.rect(60, currentY, tableWidth, rowHeight)
           .fillAndStroke(isEven ? '#f8fafc' : '#ffffff', '#e2e8f0');
        
        // Participant data with better formatting
        doc.fillColor('#374151')
           .font('Helvetica')
           .fontSize(10)
           .text(String(index + 1), 70, currentY + 12, { width: 50, align: 'center' })
           .text(registration.user?.name || 'N/A', 120, currentY + 12, { width: 150, ellipsis: true })
           .text(registration.user?.email || 'N/A', 270, currentY + 12, { width: 170, ellipsis: true })
           .text(
             registration.createdAt 
               ? new Date(registration.createdAt).toLocaleDateString('en-US', {
                   day: '2-digit',
                   month: 'short',
                   year: 'numeric'
                 })
               : 'N/A', 
             440, currentY + 12, { width: 95, align: 'center' }
           );
        
        currentY += rowHeight;
      });
      
      doc.y = currentY + 20;
    }
    
    // Enhanced Summary Statistics Section
    doc.moveDown(1.5);
    
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#fef3c7', '#f59e0b');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Event Statistics & Summary', 70, doc.y - 22)
       .moveDown(1.2);
    
    doc.fontSize(12)
       .font('Helvetica');
    
    const stats = [
      ['Total Registrations:', registrations.length.toString()],
      ['Event Capacity:', registrations.length > 50 ? 'High Participation' : registrations.length > 20 ? 'Good Participation' : 'Moderate Participation'],
      ['Registration Period:', event.createdAt ? `${Math.ceil((new Date() - new Date(event.createdAt)) / (1000 * 60 * 60 * 24))} days` : 'Unknown'],
      ['Event Status:', event.status || 'Completed'],
      ['Report Generated:', new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'short'
      })]
    ];
    
    stats.forEach(([label, value], index) => {
      const yPosition = doc.y;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(60, yPosition - 3, 475, 22)
           .fill('#fffbeb');
      }
      
      doc.fillColor('#6b7280')
         .font('Helvetica-Bold')
         .text(label, 70, yPosition, { continued: true, width: 180 })
         .fillColor('#1f2937')
         .font('Helvetica')
         .text(` ${value}`, { width: 280 })
         .moveDown(0.5);
    });
    
    // Enhanced Footer with better design
    doc.moveDown(2);
    
    // Add a separator line
    doc.strokeColor('#e2e8f0')
       .lineWidth(1)
       .moveTo(60, doc.y)
       .lineTo(535, doc.y)
       .stroke()
       .moveDown(1);
    
    doc.fontSize(9)
       .fillColor('#6b7280')
       .font('Helvetica')
       .text(
         'This report was automatically generated by the Campus Event Management System (CEMS).',
         { align: 'center' }
       )
       .moveDown(0.3)
       .text(
         `Generated on ${new Date().toLocaleDateString('en-US', {
           weekday: 'long',
           year: 'numeric',
           month: 'long',
           day: 'numeric',
           hour: '2-digit',
           minute: '2-digit',
           timeZoneName: 'short'
         })}`,
         { align: 'center' }
       )
       .moveDown(0.3)
       .text(
         'For questions or concerns, please contact the event organizer.',
         { align: 'center' }
       );
    
    doc.end();
    
  } catch (err) {
    console.error('Error generating report:', err);
    res.status(500).json({ message: "Error generating report", error: err.message });
  }
});

// Generate attendance report
router.get("/event/:eventId/attendance-report", protect, async (req, res) => {
  try {
    const { eventId } = req.params;
    
    // Fetch event with organizer details
    const event = await Event.findById(eventId).populate("createdBy", "name email");
    
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    
    // Verify the requester is the organizer or admin
    if (event.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }
    
    // Fetch attendance records
    const attendanceRecords = await Attendance.find({ event: eventId })
      .populate("user", "name email")
      .populate("markedBy", "name")
      .sort({ markedAt: 1 });
    
    // Set PDF headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_attendance_report.pdf"`);
    
    // Create PDF document with enhanced formatting
    const doc = new PDFDocument({ 
      margin: 60,
      size: 'A4',
      layout: 'portrait'
    });
    
    doc.pipe(res);
    
    // Enhanced header with better styling
    doc.fontSize(24)
       .fillColor('#1a365d')
       .font('Helvetica-Bold')
       .text('Campus Event Management System', { align: 'center' })
       .moveDown(0.3);
       
    doc.fontSize(18)
       .fillColor('#2563eb')
       .text('Event Attendance Report', { align: 'center' })
       .moveDown(0.8);
    
    // Enhanced decorative line with gradient effect
    doc.strokeColor('#e2e8f0')
       .lineWidth(2)
       .moveTo(60, doc.y)
       .lineTo(535, doc.y)
       .stroke()
       .moveDown(1.5);
    
    // Event Information Section with enhanced styling
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#f8fafc', '#e2e8f0');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Event Information', 70, doc.y - 22)
       .moveDown(1.2);
    
    doc.fontSize(12)
       .fillColor('#374151')
       .font('Helvetica');
    
    const eventInfo = [
      ['Event Name:', event.title],
      ['Description:', event.description || 'No description provided'],
      ['Date:', new Date(event.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })],
      ['Time:', event.time || 'Not specified'],
      ['Venue:', event.location || 'Not specified'],
      ['Category:', event.category || 'Uncategorized'],
      ['Status:', event.status || 'Completed']
    ];
    
    eventInfo.forEach(([label, value], index) => {
      const yPosition = doc.y;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(60, yPosition - 3, 475, 20)
           .fill('#f9fafb');
      }
      
      doc.fillColor('#6b7280')
         .font('Helvetica-Bold')
         .text(label, 70, yPosition, { continued: true, width: 140 })
         .fillColor('#1f2937')
         .font('Helvetica')
         .text(` ${value}`, { width: 350 })
         .moveDown(0.4);
    });
    
    doc.moveDown(1.5);
    
    // Organizer Information Section with enhanced styling
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#f0f9ff', '#bfdbfe');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Organizer Information', 70, doc.y - 22)
       .moveDown(1.2);
    
    doc.fontSize(12)
       .font('Helvetica');
    
    const organizerInfo = [
      ['Organizer Name:', event.createdBy?.name || 'Unknown'],
      ['Email:', event.createdBy?.email || 'Not available']
    ];
    
    organizerInfo.forEach(([label, value], index) => {
      const yPosition = doc.y;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(60, yPosition - 3, 475, 20)
           .fill('#f0f9ff');
      }
      
      doc.fillColor('#6b7280')
         .font('Helvetica-Bold')
         .text(label, 70, yPosition, { continued: true, width: 140 })
         .fillColor('#1f2937')
         .font('Helvetica')
         .text(` ${value}`, { width: 350 })
         .moveDown(0.4);
    });
    
    doc.moveDown(1.5);
    
    // Attendance Summary Section
    const totalAttendance = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(record => record.status === 'present').length;
    const absentCount = totalAttendance - presentCount;
    
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#ecfdf5', '#86efac');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text(`Attendance Summary (${totalAttendance} records)`, 70, doc.y - 22)
       .moveDown(1.2);
    
    doc.fontSize(12)
       .font('Helvetica');
    
    const attendanceSummary = [
      ['Total Records:', totalAttendance.toString()],
      ['Present:', presentCount.toString()],
      ['Absent:', absentCount.toString()],
      ['Attendance Rate:', totalAttendance > 0 ? `${Math.round((presentCount / totalAttendance) * 100)}%` : '0%']
    ];
    
    attendanceSummary.forEach(([label, value], index) => {
      const yPosition = doc.y;
      
      // Alternate row background
      if (index % 2 === 0) {
        doc.rect(60, yPosition - 3, 475, 20)
           .fill('#f0f9ff');
      }
      
      doc.fillColor('#6b7280')
         .font('Helvetica-Bold')
         .text(label, 70, yPosition, { continued: true, width: 140 })
         .fillColor('#1f2937')
         .font('Helvetica')
         .text(` ${value}`, { width: 350 })
         .moveDown(0.4);
    });
    
    doc.moveDown(1.5);
    
    // Attendance Records Section with enhanced table styling
    doc.rect(60, doc.y, 475, 30)
       .fillAndStroke('#fef3c7', '#f59e0b');
    
    doc.fillColor('#1a365d')
       .fontSize(16)
       .font('Helvetica-Bold')
       .text('Attendance Records', 70, doc.y - 22)
       .moveDown(1.2);
    
    if (attendanceRecords.length === 0) {
      doc.fontSize(12)
         .fillColor('#6b7280')
         .font('Helvetica')
         .text('No attendance records found for this event.', 70)
         .moveDown(1.5);
    } else {
      // Enhanced attendance records table
      doc.fontSize(11)
         .fillColor('#374151');
      
      const startY = doc.y;
      const rowHeight = 35;
      const tableWidth = 475;
      
      // Table headers with enhanced styling
      doc.rect(60, startY, tableWidth, rowHeight)
         .fillAndStroke('#1f2937', '#374151');
      
      doc.fillColor('#ffffff')
         .fontSize(11)
         .font('Helvetica-Bold')
         .text('S.No.', 70, startY + 12, { width: 40, align: 'center' })
         .text('Participant Name', 110, startY + 12, { width: 120, align: 'left' })
         .text('Email Address', 230, startY + 12, { width: 140, align: 'left' })
         .text('Status', 370, startY + 12, { width: 60, align: 'center' })
         .text('Marked By', 430, startY + 12, { width: 105, align: 'center' });
      
      let currentY = startY + rowHeight;
      
      // Attendance records data with enhanced formatting
      attendanceRecords.forEach((record, index) => {
        // Check if we need a new page
        if (currentY > 700) {
          doc.addPage({ margin: 60 });
          currentY = 60;
          
          // Repeat header on new page
          doc.rect(60, currentY, tableWidth, rowHeight)
             .fillAndStroke('#1f2937', '#374151');
          
          doc.fillColor('#ffffff')
             .fontSize(11)
             .font('Helvetica-Bold')
             .text('S.No.', 70, currentY + 12, { width: 40, align: 'center' })
             .text('Participant Name', 110, currentY + 12, { width: 120, align: 'left' })
             .text('Email Address', 230, currentY + 12, { width: 140, align: 'left' })
             .text('Status', 370, currentY + 12, { width: 60, align: 'center' })
             .text('Marked By', 430, currentY + 12, { width: 105, align: 'center' });
          
          currentY += rowHeight;
        }
        
        const isEven = index % 2 === 0;
        
        // Enhanced row background with border
        doc.rect(60, currentY, tableWidth, rowHeight)
           .fillAndStroke(isEven ? '#f8fafc' : '#ffffff', '#e2e8f0');
        
        // Attendance record data with better formatting
        doc.fillColor('#374151')
           .font('Helvetica')
           .fontSize(10)
           .text(String(index + 1), 70, currentY + 15, { width: 40, align: 'center' })
           .text(record.user?.name || 'N/A', 110, currentY + 15, { width: 120, ellipsis: true })
           .text(record.user?.email || 'N/A', 230, currentY + 15, { width: 140, ellipsis: true })
           .text(
             record.status?.charAt(0).toUpperCase() + record.status?.slice(1) || 'N/A', 
             370, currentY + 15, { width: 60, align: 'center' }
           )
           .text(
             record.markedBy?.name || 'N/A', 
             430, currentY + 15, { width: 105, align: 'center' }
           );
        
        currentY += rowHeight;
      });
      
      doc.y = currentY + 20;
    }
    
    // Enhanced Footer with better design
    doc.moveDown(2);
    
    // Add a separator line
    doc.strokeColor('#e2e8f0')
       .lineWidth(1)
       .moveTo(60, doc.y)
       .lineTo(535, doc.y)
       .stroke()
       .moveDown(1);
    
    doc.fontSize(9)
       .fillColor('#6b7280')
       .font('Helvetica')
       .text(
         'This attendance report was automatically generated by the Campus Event Management System (CEMS).',
         { align: 'center' }
       )
       .moveDown(0.3)
       .text(
         `Generated on ${new Date().toLocaleDateString('en-US', {
           weekday: 'long',
           year: 'numeric',
           month: 'long',
           day: 'numeric',
           hour: '2-digit',
           minute: '2-digit',
           timeZoneName: 'short'
         })}`,
         { align: 'center' }
       );
    
    doc.end();
    
  } catch (err) {
    console.error('Error generating attendance report:', err);
    res.status(500).json({ message: "Error generating attendance report", error: err.message });
  }
});

// Get event summary for organizers
router.get("/event/:eventId/summary", protect, async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const event = await Event.findById(eventId).populate("createdBy", "name email");
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    
    // Verify access
    if (event.createdBy._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: "Access denied" });
    }
    
    const participantsCount = await Registration.countDocuments({ event: eventId });
    const participants = await Registration.find({ event: eventId })
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(10); // Latest 10 participants
    
    res.json({
      event: {
        _id: event._id,
        title: event.title,
        description: event.description,
        date: event.date,
        time: event.time,
        location: event.location,
        category: event.category,
        organizer: event.createdBy
      },
      statistics: {
        totalParticipants: participantsCount,
        registrationTrend: 'stable', // You can implement this based on daily registrations
        completionStatus: event.isCompleted ? 'completed' : 'pending'
      },
      recentParticipants: participants
    });
    
  } catch (err) {
    console.error('Error fetching event summary:', err);
    res.status(500).json({ message: "Error fetching event summary" });
  }
});

module.exports = router;
