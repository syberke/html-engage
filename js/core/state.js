import { demoDate } from './format.js';
import { pics } from '../data/images.js';

const state = {
  preview: null, guest: false,
  data: null,
  page: "home",
  eventId: 0,
  boothId: 0,
  filterId: -1,
  expandedMenu: "",
  userName: "Aditya Pratama",
  previousPage: "home",
  openDialog: null,
  closeDialog: null,
  refresh: null,
  notify: null,
  renderPage: null,
  section: "",
  ticket: null,
  account: null,
  loginMode: "login",
  english: false,
  moduleKey: "agenda",
  step: 0,
  pass: null,
  database: null
};

const permissions = ["Event Information", "Participants", "Packages", "Attendance", "Reports", "Agenda", "Booths", "Virtual Queue", "Merchandise", "Quiz", "Prize Draw", "Users", "Audit", "Microsite"];

const currentEvent = () => state.data.events[state.eventId];

const activeEvents = () => state.data.events.filter(e => e.status !== "Archived");

const currentBooth = () => currentEvent().booths[state.boothId];

const coverImage = e => e.heroImageUrl || pics[e.pic || 0];

const eventStatus = e => e.status === "Published" && e.endAtUtc.slice(0, 10) < demoDate ? "Completed" : e.status;

export { state, permissions, currentEvent, currentBooth, activeEvents, eventStatus, coverImage };
