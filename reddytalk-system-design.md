# ReddyTalk.ai - System Design Document

## Executive Summary

ReddyTalk.ai is a HIPAA-compliant, multi-agent voice AI platform designed to serve as an intelligent receptionist system for healthcare clinics, with initial focus on gastroenterology practices. The system handles inbound/outbound calls, appointment management, patient verification, and seamless human escalation.

---

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           REDDYTALK.AI PLATFORM                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   SUMANA    │    │   VEENA     │    │   SATYAM    │    │   VISHNU    │  │
│  │ Receptionist│    │  Callback   │    │ Notification│    │ Escalation  │  │
│  │   Agent     │    │   Agent     │    │   Agent     │    │   Agent     │  │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘  │
│         │                  │                  │                  │          │
│         └──────────────────┴──────────────────┴──────────────────┘          │
│                                    │                                         │
│                         ┌──────────▼──────────┐                             │
│                         │   ORCHESTRATION     │                             │
│                         │   LAYER (Make.com)  │                             │
│                         └──────────┬──────────┘                             │
│                                    │                                         │
│    ┌───────────────────────────────┼───────────────────────────────┐        │
│    │                               │                               │        │
│    ▼                               ▼                               ▼        │
│ ┌──────────┐              ┌──────────────┐              ┌──────────────┐   │
│ │   VAPI   │              │  AZURE SQL   │              │    TWILIO    │   │
│ │  Voice   │              │   Database   │              │  Telephony   │   │
│ │  Engine  │              │              │              │              │   │
│ └──────────┘              └──────────────┘              └──────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Component Breakdown

| Component | Technology | Purpose |
|-----------|------------|---------|
| Voice AI Engine | Vapi | Call handling, speech recognition, TTS |
| LLM Processing | GPT-4 (Azure OpenAI) | Natural language understanding |
| Text-to-Speech | ElevenLabs | Natural voice synthesis |
| Speech-to-Text | Deepgram | Real-time transcription |
| Telephony | Twilio | Phone number management, call routing |
| Orchestration | Make.com | Workflow automation, intent routing |
| Database | Azure SQL Server | Patient data, appointments, logs |
| Backend | Azure Container Apps (FastAPI) | API services |
| Frontend | React (Next.js) | Clinic dashboard |
| Auth | Azure AD B2C | Identity management |
| Messaging | Azure Communication Services | SMS/Email notifications |

---

## 2. Multi-Agent System Design

### 2.1 Agent Specifications

#### SUMANA - Primary Receptionist Agent

```yaml
Name: Sumana
Role: Inbound Call Handler
Capabilities:
  - Answer incoming calls within 2 rings
  - Patient identity verification (Name + DOB + Last 4 SSN)
  - Appointment booking/rescheduling/cancellation
  - FAQ responses (office hours, location, insurance)
  - Medical history retrieval for returning patients
  - Escalation trigger to Vishnu
  
Response Latency: < 500ms
Availability: 24/7
```

#### VEENA - Callback Agent

```yaml
Name: Veena
Role: Outbound Callback Handler
Capabilities:
  - Process missed call queue
  - Voicemail transcription and response
  - Patient identity verification
  - Appointment scheduling from callbacks
  - Follow-up confirmation calls
  
Trigger: Missed call detected OR voicemail received
Priority: High (within 15 minutes of missed call)
```

#### SATYAM - Notification Agent

```yaml
Name: Satyam
Role: Communication Orchestrator
Capabilities:
  - SMS appointment confirmations
  - Email booking receipts
  - Reminder notifications (24h, 2h before appointment)
  - Reschedule/cancellation confirmations
  - Payment reminders (if applicable)
  
Channels: SMS, Email
Templates: Customizable per clinic
```

#### VISHNU - Escalation Agent

```yaml
Name: Vishnu
Role: Complex Case Handler
Capabilities:
  - Handle AI-unresolvable queries
  - Route to appropriate human staff
  - Log escalation reasons
  - Maintain call context during handoff
  - Emergency call routing
  
Escalation Triggers:
  - Patient requests human
  - Identity verification fails 3x
  - Complex medical questions
  - Insurance disputes
  - Emergency situations
```

### 2.2 Agent Communication Flow

```
                    ┌─────────────────┐
                    │  INCOMING CALL  │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │     SUMANA      │
                    │  (Receptionist) │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
        ┌──────────┐  ┌──────────┐  ┌──────────┐
        │  BOOKING │  │   FAQ    │  │ ESCALATE │
        │  INTENT  │  │  INTENT  │  │  INTENT  │
        └────┬─────┘  └────┬─────┘  └────┬─────┘
             │             │             │
             ▼             │             ▼
      ┌────────────┐       │      ┌────────────┐
      │ Make.com   │       │      │   VISHNU   │
      │ Workflow   │       │      │ (Escalate) │
      └─────┬──────┘       │      └─────┬──────┘
            │              │            │
            ▼              │            ▼
      ┌────────────┐       │      ┌────────────┐
      │ Azure SQL  │       │      │   HUMAN    │
      │  Database  │       │      │   STAFF    │
      └─────┬──────┘       │      └────────────┘
            │              │
            ▼              │
      ┌────────────┐       │
      │   SATYAM   │◄──────┘
      │ (Notify)   │
      └─────┬──────┘
            │
            ▼
      ┌────────────┐
      │ SMS/Email  │
      │   Sent     │
      └────────────┘
```

---

## 3. Database Schema Design

### 3.1 Core Tables

```sql
-- Clinics Table
CREATE TABLE clinics (
    clinic_id VARCHAR(10) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    address NVARCHAR(500),
    phone NVARCHAR(20),
    email NVARCHAR(200),
    subscription_tier VARCHAR(20) CHECK (subscription_tier IN ('Bronze', 'Silver', 'Gold')),
    monthly_minutes_included INT,
    overage_rate DECIMAL(5,2),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE()
);

-- Doctors Table
CREATE TABLE doctors (
    doctor_id VARCHAR(10) PRIMARY KEY,
    clinic_id VARCHAR(10) FOREIGN KEY REFERENCES clinics(clinic_id),
    name NVARCHAR(200) NOT NULL,
    specialty NVARCHAR(100),
    email NVARCHAR(200),
    phone NVARCHAR(20),
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Doctor Schedule Table
CREATE TABLE doctor_schedule (
    schedule_id INT IDENTITY(1,1) PRIMARY KEY,
    doctor_id VARCHAR(10) FOREIGN KEY REFERENCES doctors(doctor_id),
    day_of_week VARCHAR(10) CHECK (day_of_week IN ('Mon','Tue','Wed','Thu','Fri','Sat','Sun')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    appointment_duration INT DEFAULT 30, -- minutes
    is_available BIT DEFAULT 1
);

-- Patients Table (HIPAA Compliant)
CREATE TABLE patients (
    patient_id INT IDENTITY(1,1) PRIMARY KEY,
    clinic_id VARCHAR(10) FOREIGN KEY REFERENCES clinics(clinic_id),
    full_name NVARCHAR(200) NOT NULL,
    date_of_birth DATE NOT NULL,
    ssn_last4 CHAR(4) ENCRYPTED, -- Encrypted at rest
    contact_number NVARCHAR(20),
    email NVARCHAR(200),
    address NVARCHAR(500),
    insurance_provider NVARCHAR(100),
    insurance_id NVARCHAR(50),
    medical_history_json NVARCHAR(MAX), -- Encrypted JSON
    created_at DATETIME2 DEFAULT GETDATE(),
    last_visit DATETIME2,
    verification_status VARCHAR(20) DEFAULT 'unverified'
);

-- Appointments Table
CREATE TABLE appointments (
    id INT IDENTITY(1,1) PRIMARY KEY,
    confirmation_number VARCHAR(60) UNIQUE NOT NULL,
    clinic_id VARCHAR(10) FOREIGN KEY REFERENCES clinics(clinic_id),
    doctor_id VARCHAR(10) FOREIGN KEY REFERENCES doctors(doctor_id),
    patient_id INT FOREIGN KEY REFERENCES patients(patient_id),
    patient_name NVARCHAR(200),
    contact_number NVARCHAR(50),
    email NVARCHAR(200),
    appointment_start DATETIME2 NOT NULL,
    appointment_end DATETIME2 NOT NULL,
    status VARCHAR(20) DEFAULT 'booked' CHECK (status IN ('booked','confirmed','completed','cancelled','no-show')),
    notes NVARCHAR(MAX),
    created_at DATETIME2 DEFAULT GETDATE(),
    updated_at DATETIME2 DEFAULT GETDATE(),
    created_by VARCHAR(20) DEFAULT 'AI', -- AI or HUMAN
    
    INDEX idx_doctor_date (doctor_id, appointment_start),
    INDEX idx_confirmation (confirmation_number),
    INDEX idx_contact (contact_number)
);

-- Call Logs Table
CREATE TABLE call_logs (
    call_id VARCHAR(50) PRIMARY KEY,
    clinic_id VARCHAR(10) FOREIGN KEY REFERENCES clinics(clinic_id),
    call_direction VARCHAR(10) CHECK (call_direction IN ('inbound','outbound')),
    caller_number NVARCHAR(20),
    agent_name VARCHAR(20), -- Sumana, Veena, Vishnu
    call_start DATETIME2 NOT NULL,
    call_end DATETIME2,
    duration_seconds INT,
    call_status VARCHAR(20), -- answered, missed, voicemail, escalated
    transcript NVARCHAR(MAX),
    sentiment_score DECIMAL(3,2),
    intent_detected VARCHAR(50),
    outcome VARCHAR(50), -- booked, cancelled, rescheduled, faq_answered, escalated
    vapi_call_id VARCHAR(100),
    cost_cents INT,
    created_at DATETIME2 DEFAULT GETDATE()
);

-- Escalation Logs Table
CREATE TABLE escalation_logs (
    escalation_id INT IDENTITY(1,1) PRIMARY KEY,
    call_id VARCHAR(50) FOREIGN KEY REFERENCES call_logs(call_id),
    clinic_id VARCHAR(10) FOREIGN KEY REFERENCES clinics(clinic_id),
    escalation_reason NVARCHAR(500),
    escalated_to NVARCHAR(100), -- staff member name
    escalation_time DATETIME2 DEFAULT GETDATE(),
    resolution_time DATETIME2,
    resolution_notes NVARCHAR(MAX),
    was_resolved BIT DEFAULT 0
);

-- Notifications Table
CREATE TABLE notifications (
    notification_id INT IDENTITY(1,1) PRIMARY KEY,
    appointment_id INT FOREIGN KEY REFERENCES appointments(id),
    notification_type VARCHAR(20) CHECK (notification_type IN ('confirmation','reminder_24h','reminder_2h','cancellation','reschedule')),
    channel VARCHAR(10) CHECK (channel IN ('SMS','Email')),
    recipient NVARCHAR(200),
    message_content NVARCHAR(MAX),
    sent_at DATETIME2,
    delivery_status VARCHAR(20), -- sent, delivered, failed
    external_id VARCHAR(100) -- Twilio/Azure message ID
);

-- Billing & Usage Table
CREATE TABLE usage_billing (
    usage_id INT IDENTITY(1,1) PRIMARY KEY,
    clinic_id VARCHAR(10) FOREIGN KEY REFERENCES clinics(clinic_id),
    billing_month DATE NOT NULL,
    total_minutes INT DEFAULT 0,
    included_minutes INT,
    overage_minutes INT DEFAULT 0,
    overage_rate DECIMAL(5,2),
    overage_charges DECIMAL(10,2) DEFAULT 0,
    subscription_fee DECIMAL(10,2),
    total_charges DECIMAL(10,2),
    payment_status VARCHAR(20) DEFAULT 'pending',
    invoice_url NVARCHAR(500),
    created_at DATETIME2 DEFAULT GETDATE()
);
```

### 3.2 Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   CLINICS   │───────│   DOCTORS   │───────│  SCHEDULE   │
└─────────────┘       └─────────────┘       └─────────────┘
       │                     │
       │                     │
       ▼                     ▼
┌─────────────┐       ┌─────────────┐
│  PATIENTS   │◄──────│APPOINTMENTS │
└─────────────┘       └─────────────┘
       │                     │
       │                     │
       │              ┌──────┴──────┐
       │              │             │
       ▼              ▼             ▼
┌─────────────┐ ┌───────────┐ ┌───────────┐
│  CALL_LOGS  │ │ESCALATIONS│ │NOTIFICATNS│
└─────────────┘ └───────────┘ └───────────┘
```

---

## 4. Make.com Workflow Architecture

### 4.1 Main Routing Workflow

```
┌──────────────────────────────────────────────────────────────┐
│                    WEBHOOK TRIGGER                            │
│                  (Vapi Tool Call)                            │
└─────────────────────────┬────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────────┐
│                    JSON PARSER                                │
│            Parse incoming tool call payload                   │
└─────────────────────────┬────────────────────────────────────┘
                          │
                          ▼
┌──────────────────────────────────────────────────────────────┐
│                    INTENT ROUTER                              │
│                                                              │
│    ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│    │ BOOKING  │ │ CANCEL   │ │RESCHEDULE│ │EMERGENCY │     │
│    │  ROUTE   │ │  ROUTE   │ │  ROUTE   │ │  ROUTE   │     │
│    └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘     │
└─────────┼────────────┼────────────┼────────────┼─────────────┘
          │            │            │            │
          ▼            ▼            ▼            ▼
    ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
    │  SQL:    │ │  SQL:    │ │  SQL:    │ │ ESCALATE │
    │  Book    │ │  Cancel  │ │Reschedule│ │ to Human │
    │  Appt    │ │  Appt    │ │  Appt    │ │          │
    └────┬─────┘ └────┬─────┘ └────┬─────┘ └──────────┘
         │            │            │
         └────────────┴────────────┘
                      │
                      ▼
         ┌────────────────────────┐
         │   STATUS ROUTER        │
         │                        │
         │ BOOKED │ NOT_AVAILABLE │
         │ FOUND  │ CANCELLED     │
         │ ERROR  │ RESCHEDULED   │
         └───────────┬────────────┘
                     │
                     ▼
         ┌────────────────────────┐
         │   WEBHOOK RESPONSE     │
         │   (Back to Vapi)       │
         └────────────────────────┘
```

### 4.2 Intent Payloads

#### Booking Intent
```json
{
  "intent": "booking",
  "doctor_name": "Dr. Smith",
  "patient_name": "John Doe",
  "contact_number": "+1234567890",
  "email": "john@example.com",
  "appointment_date": "2025-01-15",
  "appointment_time": "10:30",
  "reason_for_visit": "Annual checkup"
}
```

#### Cancel Intent
```json
{
  "intent": "cancel",
  "email": "john@example.com",
  "mobile_number": "+1234567890",
  "confirmation_last4": "0001",
  "confirm_cancel": "true"
}
```

#### Reschedule Intent
```json
{
  "intent": "reschedule",
  "contact_number": "+1234567890",
  "confirmation_number": "APT-DR01-20250115-0001",
  "doctor_name": "Dr. Smith",
  "appointment_date": "2025-01-20",
  "appointment_time": "14:00"
}
```

---

## 5. API Design

### 5.1 RESTful Endpoints

```yaml
# Authentication
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout

# Clinics
GET    /api/clinics
GET    /api/clinics/{clinic_id}
PUT    /api/clinics/{clinic_id}

# Doctors
GET    /api/clinics/{clinic_id}/doctors
POST   /api/clinics/{clinic_id}/doctors
PUT    /api/doctors/{doctor_id}
GET    /api/doctors/{doctor_id}/schedule
PUT    /api/doctors/{doctor_id}/schedule

# Appointments
GET    /api/appointments
POST   /api/appointments
GET    /api/appointments/{confirmation_number}
PUT    /api/appointments/{confirmation_number}
DELETE /api/appointments/{confirmation_number}
GET    /api/appointments/available-slots

# Patients
GET    /api/patients
POST   /api/patients
GET    /api/patients/{patient_id}
PUT    /api/patients/{patient_id}
POST   /api/patients/verify

# Call Logs
GET    /api/calls
GET    /api/calls/{call_id}
GET    /api/calls/analytics

# Voicemails
GET    /api/voicemails
GET    /api/voicemails/{voicemail_id}
POST   /api/voicemails/{voicemail_id}/callback

# Escalations
GET    /api/escalations
PUT    /api/escalations/{escalation_id}/resolve

# Billing
GET    /api/billing/usage
GET    /api/billing/invoices
GET    /api/billing/invoices/{invoice_id}
```

### 5.2 Vapi Tool Definitions

```json
{
  "tools": [
    {
      "type": "function",
      "function": {
        "name": "bookAppointment",
        "description": "Book a new appointment for a patient",
        "parameters": {
          "type": "object",
          "properties": {
            "intent": { "type": "string", "enum": ["booking"] },
            "doctor_name": { "type": "string" },
            "patient_name": { "type": "string" },
            "contact_number": { "type": "string" },
            "email": { "type": "string" },
            "appointment_date": { "type": "string", "format": "date" },
            "appointment_time": { "type": "string", "pattern": "^[0-2][0-9]:[0-5][0-9]$" },
            "reason_for_visit": { "type": "string" }
          },
          "required": ["intent", "doctor_name", "patient_name", "contact_number", "appointment_date", "appointment_time"]
        }
      }
    },
    {
      "type": "function",
      "function": {
        "name": "cancelAppointment",
        "description": "Cancel an existing appointment",
        "parameters": {
          "type": "object",
          "properties": {
            "intent": { "type": "string", "enum": ["cancel"] },
            "email": { "type": "string" },
            "mobile_number": { "type": "string" },
            "confirmation_last4": { "type": "string", "minLength": 4, "maxLength": 4 },
            "confirm_cancel": { "type": "string", "enum": ["true", "false"] }
          },
          "required": ["intent", "confirmation_last4"]
        }
      }
    },
    {
      "type": "function",
      "function": {
        "name": "rescheduleAppointment",
        "description": "Reschedule an existing appointment",
        "parameters": {
          "type": "object",
          "properties": {
            "intent": { "type": "string", "enum": ["reschedule"] },
            "contact_number": { "type": "string" },
            "confirmation_number": { "type": "string" },
            "doctor_name": { "type": "string" },
            "appointment_date": { "type": "string", "format": "date" },
            "appointment_time": { "type": "string" }
          },
          "required": ["intent", "contact_number", "confirmation_number", "appointment_date", "appointment_time"]
        }
      }
    },
    {
      "type": "function",
      "function": {
        "name": "escalateToHuman",
        "description": "Escalate the call to a human staff member",
        "parameters": {
          "type": "object",
          "properties": {
            "intent": { "type": "string", "enum": ["emergency"] },
            "reason": { "type": "string" },
            "urgency": { "type": "string", "enum": ["low", "medium", "high", "critical"] }
          },
          "required": ["intent", "reason"]
        }
      }
    }
  ]
}
```

---

## 6. Security & Compliance

### 6.1 HIPAA Compliance Measures

| Requirement | Implementation |
|-------------|----------------|
| Data Encryption at Rest | Azure SQL TDE + Column-level encryption for PHI |
| Data Encryption in Transit | TLS 1.3 for all communications |
| Access Control | Azure AD B2C + RBAC |
| Audit Logging | All PHI access logged to Azure Monitor |
| Data Retention | Configurable per clinic (default: 7 years) |
| BAA | Business Associate Agreements with Azure, Vapi, Twilio |
| Minimum Necessary | Role-based data access restrictions |

### 6.2 Identity Verification Protocol

```
┌─────────────────────────────────────────────────────────────┐
│                 3-STEP VERIFICATION FLOW                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  STEP 1: Full Name                                          │
│  ┌────────────────────────────────────────────────────┐     │
│  │ "May I have your full name as it appears on file?" │     │
│  └────────────────────────────────────────────────────┘     │
│                          │                                   │
│                          ▼                                   │
│  STEP 2: Date of Birth                                      │
│  ┌────────────────────────────────────────────────────┐     │
│  │ "For verification, what is your date of birth?"    │     │
│  └────────────────────────────────────────────────────┘     │
│                          │                                   │
│                          ▼                                   │
│  STEP 3: Last 4 of SSN                                      │
│  ┌────────────────────────────────────────────────────┐     │
│  │ "Last 4 digits of your Social Security Number?"    │     │
│  └────────────────────────────────────────────────────┘     │
│                          │                                   │
│              ┌───────────┴───────────┐                      │
│              │                       │                      │
│              ▼                       ▼                      │
│       ┌──────────┐           ┌──────────────┐              │
│       │ VERIFIED │           │ FAILED (3x)  │              │
│       │ Continue │           │ → ESCALATE   │              │
│       └──────────┘           └──────────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Pricing & Billing Model

### 7.1 Subscription Tiers

| Tier | Monthly Fee | Included Minutes | Overage Rate | Features |
|------|-------------|------------------|--------------|----------|
| **Bronze** | $499 | 500 | $0.30/min | Basic AI receptionist, SMS confirmations |
| **Silver** | $999 | 1,500 | $0.25/min | + Callback agent, email notifications, basic dashboard |
| **Gold** | $2,499 | 5,000 | $0.20/min | + Full agent suite, advanced analytics, priority support |

### 7.2 Cost Structure Analysis

Based on real-world data from 4 gastroenterology clinics:

| Cost Component | Per-Minute Cost |
|----------------|-----------------|
| Vapi Platform | $0.05 |
| GPT-4 Processing | $0.035 |
| ElevenLabs TTS | $0.02 |
| Deepgram STT | $0.015 |
| Twilio Telephony | $0.02 |
| Azure Infrastructure | $0.01 |
| **Total Base Cost** | **$0.15/min** |

**Target Profit Margin:** 75%
**Required Enterprise Clients:** 15+ at Gold tier

---

## 8. Performance Requirements

### 8.1 SLAs

| Metric | Target |
|--------|--------|
| AI Response Latency | < 500ms |
| System Uptime | 99.9% |
| Call Answer Rate | ≥ 95% |
| Patient Verification Success | ≥ 90% |
| Escalation Rate | < 5% per 1,000 calls |
| SMS/Email Delivery | 100% |

### 8.2 Scalability Targets

- Support 30,000+ calls/month per clinic
- Horizontal scaling via Azure Container Apps
- Auto-scaling based on call volume
- Multi-region deployment for disaster recovery

---

## 9. Monitoring & Observability

### 9.1 Dashboard Metrics

```
┌─────────────────────────────────────────────────────────────┐
│                    CLINIC DASHBOARD                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Total Calls │  │ Answer Rate │  │ Avg Duration│         │
│  │    1,247    │  │    96.3%    │  │   4:32      │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │ Appointments│  │ Escalations │  │ Minutes Used│         │
│  │    342      │  │     12      │  │   2,847     │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              CALL VOLUME BY HOUR                     │   │
│  │  ████████████████████████████████████████████████   │   │
│  │  8AM  9  10  11  12  1PM  2   3   4   5   6   7PM   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 9.2 Alert Thresholds

| Alert | Condition | Severity |
|-------|-----------|----------|
| High Response Latency | > 1000ms for 5 min | Warning |
| System Down | No heartbeat for 1 min | Critical |
| High Escalation Rate | > 10% in 1 hour | Warning |
| Database Connection Failed | Connection timeout | Critical |
| Low Answer Rate | < 90% in 1 hour | Warning |

---

## 10. Deployment Architecture

### 10.1 Azure Infrastructure

```
┌─────────────────────────────────────────────────────────────┐
│                    AZURE SUBSCRIPTION                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │               RESOURCE GROUP: reddytalk-prod         │   │
│  │                                                       │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │  Container  │  │  Container  │  │  Container  │   │   │
│  │  │   App:      │  │   App:      │  │   App:      │   │   │
│  │  │  api-prod   │  │ worker-prod │  │ dashboard   │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  │                                                       │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │   Azure     │  │   Azure     │  │   Azure     │   │   │
│  │  │ SQL Server  │  │    Blob     │  │  Key Vault  │   │   │
│  │  │ reddydb     │  │  Storage    │  │  secrets    │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  │                                                       │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │   │
│  │  │   Azure     │  │   Azure     │  │   Azure     │   │   │
│  │  │   AD B2C    │  │  Monitor    │  │  Comm Svc   │   │   │
│  │  │   (Auth)    │  │  (Logs)     │  │ (SMS/Email) │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘   │   │
│  │                                                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 10.2 CI/CD Pipeline

```yaml
# GitHub Actions Workflow
name: Deploy ReddyTalk

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build API Container
        run: docker build -t reddytalk-api ./api
        
      - name: Push to Azure Container Registry
        run: |
          az acr login --name reddytalkacr
          docker push reddytalkacr.azurecr.io/reddytalk-api:${{ github.sha }}
          
      - name: Deploy to Container Apps
        run: |
          az containerapp update \
            --name api-prod \
            --resource-group reddytalk-prod \
            --image reddytalkacr.azurecr.io/reddytalk-api:${{ github.sha }}
```

---

## 11. Future Roadmap

### Phase 2 (Q2 2025)
- EHR/EMR Integration (Epic, Cerner)
- Multi-language support (Spanish, Vietnamese)
- Advanced analytics dashboard
- Mobile app for clinic staff

### Phase 3 (Q3 2025)
- Real-time language translation
- Insurance verification automation
- Patient portal integration
- Predictive no-show modeling

### Phase 4 (Q4 2025)
- White-label solution for healthcare networks
- AI-powered medical triage assistance
- Telehealth scheduling integration
- Revenue cycle management integration

---

## 12. Appendix

### A. Glossary

| Term | Definition |
|------|------------|
| PHI | Protected Health Information |
| BAA | Business Associate Agreement |
| TTS | Text-to-Speech |
| STT | Speech-to-Text |
| NLU | Natural Language Understanding |
| RBAC | Role-Based Access Control |

### B. References

- [HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [Azure HIPAA Compliance](https://docs.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us)
- [Vapi Documentation](https://docs.vapi.ai)
- [Twilio Voice API](https://www.twilio.com/docs/voice)

---

*Document Version: 1.0*
*Last Updated: November 2025*
*Author: ReddyTalk.ai Engineering Team*
