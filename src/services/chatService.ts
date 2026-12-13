/**
 * AIAC APAC Vis Pre-Moot Communication & Secure Messaging Service
 * Manages official channels and role-based communication streams.
 */

import { Role } from '../types';

export interface ChatMessage {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  senderInstitution?: string;
  content: string;
  timestamp: string;
  isUrgent?: boolean;
  chamberRef?: string;
}

export interface ChatChannel {
  id: string;
  name: string;
  description: string;
  allowedRoles: Role[];
  iconType: 'broadcast' | 'tribunal' | 'ops' | 'team' | 'direct';
  unreadCount?: number;
}

export const OFFICIAL_CHANNELS: ChatChannel[] = [
  {
    id: 'ch-oc-broadcasts',
    name: 'OC Official Broadcasts',
    description: 'Direct notices & updates from the Organising Committee to all participants.',
    allowedRoles: ['admin', 'arbitrator', 'team', 'zoom-manager'],
    iconType: 'broadcast',
  },
  {
    id: 'ch-tribunal-private',
    name: 'Arbitrators Channel',
    description: 'Private channel for Arbitrators and the Organising Committee to coordinate hearings and scoring.',
    allowedRoles: ['admin', 'arbitrator'],
    iconType: 'tribunal',
  },
  {
    id: 'ch-ops-room',
    name: 'Zoom Managers & Operations',
    description: 'Live coordination between Zoom Managers and the Organising Committee.',
    allowedRoles: ['admin', 'zoom-manager'],
    iconType: 'ops',
  },
  {
    id: 'ch-team-registry',
    name: 'University Team Helpdesk',
    description: 'Assistance for University Teams with registration, Zoom links, fee settlement, and visa letters.',
    allowedRoles: ['admin', 'team', 'zoom-manager', 'arbitrator'],
    iconType: 'team',
  },
  {
    id: 'ch-emergency-spares',
    name: 'Standby Arbitrators & Hotline',
    description: 'Urgent channel for room changes, missing teams, or standby arbitrator dispatch.',
    allowedRoles: ['admin', 'arbitrator', 'zoom-manager'],
    iconType: 'broadcast',
  },
];

export const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    channelId: 'ch-oc-broadcasts',
    senderId: 'admin-oc',
    senderName: 'Organising Committee',
    senderRole: 'admin',
    senderInstitution: 'AIAC APAC Vis Pre-Moot Secretariat',
    content:
      'Welcome to the 6th edition of the AIAC APAC Vis Pre-Moot 2027. General rounds commence online via Zoom on 30 January 2027.',
    timestamp: '2027-01-20T08:30:00Z',
    isUrgent: false,
  },
  {
    id: 'msg-2',
    channelId: 'ch-tribunal-private',
    senderId: 'arb-2',
    senderName: 'Arb Example Two',
    senderRole: 'arbitrator',
    senderInstitution: 'Example Arbitration',
    content:
      'Colleagues: Please keep score calibration in mind during deliberations. The portal alerts us if there is a significant spread between arbitrator scores before final submission.',
    timestamp: '2027-01-30T09:15:00Z',
    isUrgent: false,
  },
  {
    id: 'msg-3',
    channelId: 'ch-ops-room',
    senderId: 'zm-1',
    senderName: 'Zoom Example One',
    senderRole: 'zoom-manager',
    senderInstitution: 'Zoom Manager',
    content:
      'Hearing Room 1: Both University Teams and all 3 Arbitrators have checked in via Zoom. Oral arguments are underway.',
    timestamp: '2027-01-30T09:05:00Z',
    isUrgent: false,
  },
  {
    id: 'msg-4',
    channelId: 'ch-ops-room',
    senderId: 'zm-2',
    senderName: 'Zoom Operations Desk',
    senderRole: 'zoom-manager',
    senderInstitution: 'AIAC Technical Support',
    content:
      'Breakout Room 1 is active and verified. Zoom Room 3 (Standby) is ready if any hearing runs over schedule.',
    timestamp: '2027-01-30T09:08:00Z',
    isUrgent: false,
  },
  {
    id: 'msg-5',
    channelId: 'ch-team-registry',
    senderId: 'team-4',
    senderName: 'Morgan Example',
    senderRole: 'team',
    senderInstitution: 'National Law School of India University',
    content:
      'Hello Secretariat, we have submitted our passport details for the Malaysia visa support letter. Could you confirm once it is available in our portal?',
    timestamp: '2027-01-30T10:00:00Z',
    isUrgent: false,
  },
  {
    id: 'msg-6',
    channelId: 'ch-team-registry',
    senderId: 'admin-oc',
    senderName: 'Organising Committee',
    senderRole: 'admin',
    senderInstitution: 'AIAC APAC Vis Pre-Moot Secretariat',
    content:
      'Your visa support letter has been issued and is now available to download directly from your University Team Portal.',
    timestamp: '2027-01-30T10:12:00Z',
    isUrgent: false,
  },
];
