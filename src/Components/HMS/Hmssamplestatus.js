import React, { useState, useEffect, useRef } from "react";
import { format } from "date-fns";
import styled, {
  createGlobalStyle,
  ThemeProvider,
  keyframes,
  css,
} from "styled-components";
import {
  Calendar,
  Search,
  Check,
  X,
  AlertCircle,
  CheckCircle,
  Keyboard,
} from "lucide-react";
import apiRequest from "../Auth/apiRequest";

const blink = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
`;

const theme = {
  colors: {
    primary: "#4f46e5",
    primaryHover: "#4338ca",
    secondary: "#6b7280",
    secondaryHover: "#4b5563",
    success: "#10b981",
    danger: "#ef4444",
    warning: "#f59e0b",
    background: "#ffffff",
    backgroundAlt: "#f9fafb",
    text: "#1f2937",
    textLight: "#6b7280",
    border: "#e5e7eb",
    borderDark: "#d1d5db",
  },
  borderRadius: {
    sm: "0.25rem",
    md: "0.375rem",
    lg: "0.5rem",
    xl: "0.75rem",
    full: "9999px",
  },
  shadows: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
  },
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px",
  },
};

const GlobalStyle = createGlobalStyle`
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    color: ${(props) => props.theme.colors.text};
    background-color: ${(props) => props.theme.colors.backgroundAlt};
    line-height: 1.5;
  }
`;

const Container = styled.div`
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 1rem;

  @media (min-width: ${(props) => props.theme.breakpoints.md}) {
    padding: 0 2rem;
  }
`;

const Card = styled.div`
  background-color: ${(props) => props.theme.colors.background};
  border-radius: ${(props) => props.theme.borderRadius.lg};
  box-shadow: ${(props) => props.theme.shadows.md};
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1.5rem;

  @media (min-width: ${(props) => props.theme.breakpoints.md}) {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
`;

const Title = styled.h1`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${(props) => props.theme.colors.text};

  @media (min-width: ${(props) => props.theme.breakpoints.md}) {
    font-size: 1.875rem;
  }
`;

const DatePickerWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DateButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: ${(props) => props.theme.colors.background};
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: ${(props) => props.theme.borderRadius.md};
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  color: ${(props) => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${(props) => props.theme.colors.borderDark};
  }
`;

const DateDisplay = styled.span`
  font-weight: 500;
`;

const CalendarContainer = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  z-index: 10;
  margin-top: 0.5rem;
  background-color: ${(props) => props.theme.colors.background};
  border-radius: ${(props) => props.theme.borderRadius.md};
  box-shadow: ${(props) => props.theme.shadows.lg};
  padding: 1rem;
  border: 1px solid ${(props) => props.theme.colors.border};
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.25rem;
`;

const CalendarHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
`;

const CalendarDay = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${(props) => props.theme.borderRadius.md};
  border: none;
  background-color: ${(props) =>
    props.selected ? props.theme.colors.primary : "transparent"};
  color: ${(props) => (props.selected ? "white" : props.theme.colors.text)};
  cursor: pointer;

  &:hover {
    background-color: ${(props) =>
    props.selected
      ? props.theme.colors.primaryHover
      : props.theme.colors.backgroundAlt};
  }
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
  flex-wrap: wrap;
`;

const SearchContainer = styled.div`
  position: relative;
  width: 100%;
  max-width: 24rem;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.625rem 1rem 0.625rem 2.5rem;
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: ${(props) => props.theme.borderRadius.myd};
  font-size: 0.875rem;
  color: ${(props) => props.theme.colors.text};
  background-color: ${(props) => props.theme.colors.background};

  &:focus {
    outline: none;
    border-color: ${(props) => props.theme.colors.primary};
    box-shadow: 0 0 0 1px ${(props) => props.theme.colors.primary};
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: ${(props) => props.theme.colors.textLight};
`;

const BarcodeSearchWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  max-width: 28rem;
  min-width: 200px;
  @media (max-width: ${(props) => props.theme.breakpoints?.md || "768px"}) {
    max-width: 100%;
  }
`;

const StepButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: ${(props) => props.theme.borderRadius.md};
  background: ${(props) => props.theme.colors.backgroundAlt || props.theme.colors.background};
  color: ${(props) => props.theme.colors.primary};
  font-size: 1.25rem;
  font-weight: 600;
  cursor: pointer;
  transition: ${(props) => props.theme.transitions?.default || "all 0.2s ease-in-out"};
  line-height: 1;
  &:hover {
    background: ${(props) => props.theme.colors.primary};
    color: white;
    border-color: ${(props) => props.theme.colors.primary};
    box-shadow: 0 2px 8px ${(props) => props.theme.colors.primary}40;
  }
  &:active {
    transform: scale(0.95);
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
`;

const Th = styled.th`
  text-align: left;
  padding: 0.75rem 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: ${(props) => props.theme.colors.textLight};
  border-bottom: 1px solid ${(props) => props.theme.colors.border};
`;

const Td = styled.td`
  padding: 1rem;
  font-size: 0.875rem;
  border-bottom: 1px solid ${(props) => props.theme.colors.border};
  vertical-align: middle;
`;

const Tr = styled.tr`
  &:hover {
    background-color: ${(props) => props.theme.colors.backgroundAlt};
  }
`;

const EmergencyBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: ${(props) => props.theme.borderRadius.full};
  text-transform: uppercase;
  letter-spacing: 0.05em;

  ${(props) =>
    props.emergency &&
    css`
      background-color: ${props.theme.colors.danger};
      color: white;
      animation: ${blink} 1.5s ease-in-out infinite;
    `}

  ${(props) =>
    props.normal &&
    css`
      background-color: ${props.theme.colors.success}20;
      color: ${props.theme.colors.success};
    `}
`;

const TatBadge = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.15rem 0.45rem;
  border-radius: ${(props) => props.theme.borderRadius.sm};
  background-color: #e0e7ff;
  color: #3730a3;
  white-space: nowrap;
`;

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: ${(props) => props.theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.2s ease;

  ${(props) =>
    props.primary &&
    `
    background-color: ${props.theme.colors.primary};
    color: white;
    border: none;
    
    &:hover {
      background-color: ${props.theme.colors.primaryHover};
    }
  `}

  ${(props) =>
    props.secondary &&
    `
    background-color: white;
    color: ${props.theme.colors.text};
    border: 1px solid ${props.theme.colors.border};
    
    &:hover {
      background-color: ${props.theme.colors.backgroundAlt};
    }
  `}
  
  ${(props) =>
    props.success &&
    `
    background-color: ${props.theme.colors.success};
    color: white;
    border: none;
    
    &:hover {
      background-color: ${props.theme.colors.success}e6;
    }
  `}
  
  ${(props) =>
    props.danger &&
    `
    background-color: ${props.theme.colors.danger};
    color: white;
    border: none;
    
    &:hover {
      background-color: ${props.theme.colors.danger}e6;
    }
  `}
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;

    &:hover {
      background-color: ${(props) =>
    props.success
      ? props.theme.colors.success
      : props.primary
        ? props.theme.colors.primary
        : props.secondary
          ? "white"
          : "initial"};
    }
  }
`;

const Modal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  margin-left: 15%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
`;

const ModalContent = styled.div`
  background-color: ${(props) => props.theme.colors.background};
  border-radius: ${(props) => props.theme.borderRadius.lg};
  box-shadow: ${(props) => props.theme.shadows.lg};
  width: 90%;
  max-width: 1100px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 1.5rem;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid ${(props) => props.theme.colors.border};
  flex-wrap: wrap;
  gap: 0.75rem;
`;

const ModalTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
`;

const ShortcutHintBar = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  background-color: #f5f3ff;
  border: 1px solid #c7d2fe;
  padding: 0.35rem 0.75rem;
  border-radius: ${(props) => props.theme.borderRadius.md};
  font-size: 0.8125rem;
  color: #3730a3;

  @media (max-width: 640px) {
    width: 100%;
    justify-content: center;
  }
`;

const ShortcutBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 500;
`;

const Kbd = styled.kbd`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.15rem 0.45rem;
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  color: #1e1b4b;
  background-color: #ffffff;
  border: 1px solid #a5b4fc;
  border-radius: ${(props) => props.theme.borderRadius.sm};
  box-shadow: 0 1px 2px rgba(79, 70, 229, 0.12);
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: ${(props) => props.theme.colors.textLight};

  &:hover {
    color: ${(props) => props.theme.colors.text};
  }
`;

const Select = styled.select`
  width: fit-content;
  padding: 0.5rem;
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: ${(props) => props.theme.borderRadius.md};
  font-size: 0.875rem;
  background-color: ${(props) => props.theme.colors.background};

  &:focus {
    outline: none;
    border-color: ${(props) => props.theme.colors.primary};
  }
`;

const Checkbox = styled.input.attrs({ type: "checkbox" })`
  width: 1rem;
  height: 1rem;
  cursor: pointer;
`;

const Textarea = styled.textarea`
  width: 100%;
  min-width: 180px;
  padding: 0.5rem;
  border: 1px solid ${(props) => props.theme.colors.border};
  border-radius: ${(props) => props.theme.borderRadius.md};
  font-size: 0.875rem;
  resize: vertical;
  min-height: 60px;

  &:focus {
    outline: none;
    border-color: ${(props) => props.theme.colors.primary};
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 1.5rem;
  justify-content: flex-end;
`;

const Alert = styled.div`
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
  border-radius: ${(props) => props.theme.borderRadius.md};
  display: flex;
  align-items: center;
  gap: 0.5rem;

  ${(props) =>
    props.success &&
    `
    background-color: ${props.theme.colors.success}20;
    color: ${props.theme.colors.success};
  `}

  ${(props) =>
    props.error &&
    `
    background-color: ${props.theme.colors.danger}20;
    color: ${props.theme.colors.danger};
  `}
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
`;

const EmptyStateText = styled.p`
  color: ${(props) => props.theme.colors.textLight};
  margin-top: 1rem;
  max-width: 24rem;
`;

const SimpleDatePicker = ({ selectedDate, onChange, onClose }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date(selectedDate));
  const daysInMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth() + 1,
    0,
  ).getDate();
  const firstDayOfMonth = new Date(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    1,
  ).getDay();

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i));
  }

  const prevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  };

  const isSelectedDate = (date) => {
    return (
      date &&
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  return (
    <CalendarContainer>
      <CalendarHeader>
        <Button secondary onClick={prevMonth}>
          &lt;
        </Button>
        <span>{format(currentMonth, "MMMM yyyy")}</span>
        <Button secondary onClick={nextMonth}>
          &gt;
        </Button>
      </CalendarHeader>
      <CalendarGrid>
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => (
          <div key={index} style={{ textAlign: "center", padding: "0.25rem" }}>
            {day}
          </div>
        ))}
        {days.map((day, index) => (
          <CalendarDay
            key={index}
            selected={isSelectedDate(day)}
            onClick={() => day && onChange(day)}
            disabled={!day}
          >
            {day ? day.getDate() : ""}
          </CalendarDay>
        ))}
      </CalendarGrid>
      <ButtonGroup>
        <Button secondary onClick={onClose}>
          Close
        </Button>
      </ButtonGroup>
    </CalendarContainer>
  );
};

const HmsSampleStatus = () => {
  const storedName =
    typeof window !== "undefined" ? localStorage.getItem("name") : null;
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleBarcodeStep = (delta) => {
    setSearchQuery((prev) => {
      const match = prev.match(/^(.*?)(\d+)$/);
      if (match) {
        const prefix = match[1];
        const num = parseInt(match[2], 10);
        const padLength = match[2].length;
        const next = Math.max(0, num + delta);
        return prefix + String(next).padStart(padLength, "0");
      }
      return delta > 0 ? prev + "1" : prev;
    });
  };
  const [statusFilter, setStatusFilter] = useState("All");
  const [opIpFilter, setopIPFilter] = useState("All");
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedBarcode, setSelectedBarcode] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPatientTests, setCurrentPatientTests] = useState([]);
  const [selectedTests, setSelectedTests] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState("");
  const Labbaseurl = process.env.REACT_APP_BACKEND_LAB_BASE_URL;

  // Refs to always access fresh state in keyboard event listeners
  const selectAllTestsRef = useRef();
  const saveAllTestsRef = useRef();
  const isSavingRef = useRef(isSaving);
  const isSavedRef = useRef(isSaved);
  const selectedTestsRef = useRef(selectedTests);
  const currentPatientTestsRef = useRef(currentPatientTests);
  const remarksRef = useRef(remarks);

  selectAllTestsRef.current = () => selectAllTests();
  saveAllTestsRef.current = () => saveAllTestsForPatient();
  isSavingRef.current = isSaving;
  isSavedRef.current = isSaved;
  selectedTestsRef.current = selectedTests;
  currentPatientTestsRef.current = currentPatientTests;
  remarksRef.current = remarks;
  // Add this function inside the component, before the useEffects
  const fetchPatientsByDate = async () => {
    setLoading(true);
    try {
      const localFromDate = new Date(fromDate);
      localFromDate.setMinutes(
        localFromDate.getMinutes() - localFromDate.getTimezoneOffset(),
      );
      const formattedFromDate = localFromDate.toISOString().split("T")[0];

      const localToDate = new Date(toDate);
      localToDate.setMinutes(
        localToDate.getMinutes() - localToDate.getTimezoneOffset(),
      );
      const formattedToDate = localToDate.toISOString().split("T")[0];

      const result = await apiRequest(
        `${Labbaseurl}hms_sample_patient/?from_date=${formattedFromDate}&to_date=${formattedToDate}`,
        "GET",
      );

      if (result.success) {
        const patientsData =
          typeof result.data === "string"
            ? JSON.parse(result.data)
            : result.data;
        setPatients(patientsData.data || []);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentDateTime(format(now, "yyyy-MM-dd HH:mm:ss"));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchPatientsByDate();
  }, [fromDate, toDate, Labbaseurl]);

  // Keyboard shortcut listener for Modal (Shift+A to select all, Shift+S to save, Esc to close)
  useEffect(() => {
    if (!showModal) return;

    const handleKeyDown = (e) => {
      // Shift + A to select/deselect all test checkboxes
      if (
        e.shiftKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        (e.key === "A" || e.key === "a" || e.code === "KeyA")
      ) {
        e.preventDefault();
        if (!isSavingRef.current && !isSavedRef.current) {
          selectAllTestsRef.current?.();
        }
        return;
      }

      // Shift + S to save tests
      if (
        e.shiftKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.metaKey &&
        (e.key === "S" || e.key === "s" || e.code === "KeyS")
      ) {
        if (
          e.target &&
          e.target.closest &&
          e.target.closest("[data-modal-close='true']")
        ) {
          return;
        }
        e.preventDefault();
        if (!isSavingRef.current && !isSavedRef.current) {
          saveAllTestsRef.current?.();
        }
        return;
      }

      // Esc to close modal
      if (e.key === "Escape") {
        e.preventDefault();
        if (!isSavingRef.current) {
          closeModal();
        }
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showModal]);

  const handleStatusChange = (testId, status) => {
    setCurrentPatientTests((prevTests) => {
      const updated = prevTests.map((test) =>
        test.test_id === testId ? { ...test, status } : test,
      );
      currentPatientTestsRef.current = updated;
      return updated;
    });

    if (status === "Sample Collected") {
      setSelectedTests((prev) => {
        const next = prev.includes(testId) ? prev : [...prev, testId];
        selectedTestsRef.current = next;
        return next;
      });
    } else {
      setSelectedTests((prev) => {
        const next = prev.filter((id) => id !== testId);
        selectedTestsRef.current = next;
        return next;
      });
    }

    if (status !== "Cancelled") {
      setRemarks((prev) => {
        if (!(testId in prev)) return prev;
        const updated = { ...prev };
        delete updated[testId];
        remarksRef.current = updated;
        return updated;
      });
    }
  };

  const handleRemarksChange = (testId, value) => {
    setRemarks((prev) => {
      const updated = { ...prev, [testId]: value };
      remarksRef.current = updated;
      return updated;
    });
  };

  const toggleSelectTest = (testId) => {
    const isCurrentlySelected = selectedTests.includes(testId);
    handleStatusChange(
      testId,
      isCurrentlySelected ? "Pending" : "Sample Collected",
    );
  };

  const saveAllTestsForPatient = async () => {
    if (isSavingRef.current || isSavedRef.current) return;
    setIsSaving(true);
    isSavingRef.current = true;
    try {
      const patient = patients.find(
        (p) =>
          p.patient_id === selectedPatientId && p.barcode === selectedBarcode,
      );
      if (!patient) {
        setError("Patient not found for the selected barcode");
        setSuccessMessage(null);
        setTimeout(() => setError(null), 3000);
        return;
      }

      const activeSelectedTests =
        selectedTestsRef.current && selectedTestsRef.current.length > 0
          ? selectedTestsRef.current
          : selectedTests;
      const activePatientTests =
        currentPatientTestsRef.current && currentPatientTestsRef.current.length > 0
          ? currentPatientTestsRef.current
          : currentPatientTests;
      const activeRemarks = remarksRef.current || remarks;

      const resolvedTests = activePatientTests.map((test) => {
        const effectiveStatus =
          test.status === "Cancelled"
            ? "Cancelled"
            : activeSelectedTests.includes(test.test_id) ||
                test.status === "Sample Collected"
              ? "Sample Collected"
              : "Pending";
        return { ...test, effectiveStatus };
      });

      const hasActionableTest = resolvedTests.some(
        (t) =>
          t.effectiveStatus === "Sample Collected" ||
          t.effectiveStatus === "Cancelled",
      );

      if (!hasActionableTest) {
        setError("Please select at least one test to collect or cancel");
        setSuccessMessage(null);
        setTimeout(() => setError(null), 3000);
        return;
      }

      for (const test of resolvedTests) {
        if (test.effectiveStatus === "Cancelled") {
          const remarkText = activeRemarks[test.test_id];
          if (!remarkText || remarkText.trim() === "") {
            setError(
              `Please provide cancellation remarks for test: ${
                test.testname || test.test_name
              }`,
            );
            setSuccessMessage(null);
            setTimeout(() => setError(null), 3000);
            return;
          }
        }
      }

      const formatDateTime = (date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const hours = String(d.getHours()).padStart(2, "0");
        const minutes = String(d.getMinutes()).padStart(2, "0");
        const seconds = String(d.getSeconds()).padStart(2, "0");
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      };

      const currentTime = formatDateTime(new Date());
      const formattedDate = formatDateTime(new Date(patient.date));

      // Prepare data for POST (send all tests)
      const formattedData = {
        barcode: patient.barcode,
        billnumber: patient.billnumber,
        date: formattedDate,
        testdetails: resolvedTests.map((test) => {
          const status = test.effectiveStatus;

          return {
            test_id: test.test_id,
            samplestatus: status,
            samplecollected_time:
              status === "Sample Collected" ? currentTime : null,
            received_time: null,
            rejected_time: null,
            cancelled_time: status === "Cancelled" ? currentTime : null,
            collectd_by: status === "Sample Collected" ? storedName : null,
            received_by: null,
            rejected_by: null,
            cancelled_by: status === "Cancelled" ? storedName : null,
            remarks:
              status === "Cancelled"
                ? activeRemarks[test.test_id].trim()
                : null,
          };
        }),
      };

      // Try POST first
      const result = await apiRequest(
        `${Labbaseurl}hms_sample_status/`,
        "POST",
        formattedData,
      );

      if (result.success) {
        setSuccessMessage(
          result.data?.message ||
          `All test data saved successfully for ${patient.patientname || "patient"
          }`,
        );
        setError(null);
        setIsSaved(true);
        isSavedRef.current = true;
        setTimeout(() => {
          setSuccessMessage(null);
          closeModal();
          fetchPatientsByDate();
        }, 3000);
      } else {
        // If POST fails with 409 (conflict), try PATCH instead
        if (result.status === 409) {
          const patchData = {
            patient_id: patient.patient_id,
            barcode: patient.barcode,
            billnumber: patient.billnumber,
            testdetails: resolvedTests
              .filter(
                (test) =>
                  test.effectiveStatus === "Sample Collected" ||
                  test.effectiveStatus === "Cancelled",
              )
              .map((test) => {
                const isCancelled = test.effectiveStatus === "Cancelled";
                return {
                  test_id: test.test_id,
                  samplestatus: test.effectiveStatus,
                  samplecollected_time: isCancelled ? null : currentTime,
                  collectd_by: isCancelled ? null : storedName,
                  cancelled_time: isCancelled ? currentTime : null,
                  cancelled_by: isCancelled ? storedName : null,
                  remarks: isCancelled
                    ? activeRemarks[test.test_id].trim()
                    : null,
                };
              }),
          };

          const patchResult = await apiRequest(
            `${Labbaseurl}hms_patch_sample_status/${patient.barcode}/`,
            "PATCH",
            patchData,
          );

          if (patchResult.success) {
            setSuccessMessage(
              patchResult.data?.message || "Sample status updated successfully",
            );
            setError(null);
            setIsSaved(true);
            isSavedRef.current = true;
            setTimeout(() => {
              setSuccessMessage(null);
              closeModal();
              fetchPatientsByDate();
            }, 3000);
          } else {
            setError(patchResult.error || "Failed to update sample status");
            setSuccessMessage(null);
            setTimeout(() => setError(null), 3000);
          }
        } else {
          setError(result.error || "Failed to save tests");
          setSuccessMessage(null);
          setTimeout(() => setError(null), 3000);
        }
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      setError(error.message || "An unexpected error occurred");
      setSuccessMessage(null);
      setTimeout(() => setError(null), 3000);
    } finally {
      setIsSaving(false);
      isSavingRef.current = false;
    }
  };
  const selectAllTests = () => {
    const allSelected =
      currentPatientTests.length > 0 &&
      currentPatientTests.every((test) =>
        selectedTests.includes(test.test_id),
      );

    setRemarks({});
    remarksRef.current = {};

    if (allSelected) {
      setSelectedTests([]);
      selectedTestsRef.current = [];
      const updated = currentPatientTests.map((test) => ({
        ...test,
        status: "Pending",
      }));
      setCurrentPatientTests(updated);
      currentPatientTestsRef.current = updated;
    } else {
      const allTestIds = currentPatientTests.map((test) => test.test_id);
      setSelectedTests(allTestIds);
      selectedTestsRef.current = allTestIds;
      const updated = currentPatientTests.map((test) => ({
        ...test,
        status: "Sample Collected",
      }));
      setCurrentPatientTests(updated);
      currentPatientTestsRef.current = updated;
    }
  };

  const openModal = async (patientId, barcode) => {
    setSelectedPatientId(patientId);
    setSelectedBarcode(barcode);
    setShowModal(true);
    setSelectedTests([]);
    selectedTestsRef.current = [];
    setRemarks({});
    remarksRef.current = {};
    setIsSaving(false);
    isSavingRef.current = false;
    setIsSaved(false);
    isSavedRef.current = false;

    try {
      const patient = patients.find(
        (p) => p.patient_id === patientId && p.barcode === barcode,
      );

      if (!patient || !patient.testdetails) {
        setError("No test details found for the selected patient and barcode");
        setCurrentPatientTests([]);
        currentPatientTestsRef.current = [];
        return;
      }

      // Directly use patient test details from fetchPatientsByDate
      const allTests = patient.testdetails.map((test) => ({
        ...test,
        status: "Pending",
        samplestatus: "Pending",
        department: test.department || "N/A",
        collection_container: test.collection_container || "N/A",
        container: test.collection_container || "N/A",
        testname: test.testname || test.test_name || "N/A",
        TAT_Time: test.TAT_Time || test.tat_time || test.TAT || "",
      }));

      setCurrentPatientTests(allTests);
      currentPatientTestsRef.current = allTests;
    } catch (err) {
      console.error("Error in openModal:", err);
      setError("Error loading test details: " + err.message);
      setCurrentPatientTests([]);
      currentPatientTestsRef.current = [];
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPatientId(null);
    setSelectedBarcode(null);
    setError(null);
    setSuccessMessage(null);
    setSelectedTests([]);
    setCurrentPatientTests([]);
    setRemarks({});
    selectedTestsRef.current = [];
    currentPatientTestsRef.current = [];
    remarksRef.current = {};
    setIsSaving(false);
    isSavingRef.current = false;
    setIsSaved(false);
    isSavedRef.current = false;
  };

  const filteredPatients = (patients || []).filter((patient) => {
    const matchesSearch =
      patient.patientname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.patient_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.barcode?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Emergency" && patient.is_emergency) ||
      (statusFilter === "Normal" && !patient.is_emergency);

    const opIpStatus =
      opIpFilter === "All" ||
      (opIpFilter === "OP" && patient.opiptype === "OP") ||
      (opIpFilter === "IP" && patient.opiptype === "IP");

    return matchesSearch && matchesStatus && opIpStatus;
  });

  const getCurrentPatient = () => {
    return patients.find(
      (p) =>
        p.patient_id === selectedPatientId && p.barcode === selectedBarcode,
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Container>
        <Card>
          <Header>
            <Title>HMS Patient Sample Collection</Title>
            <div
              style={{
                display: "flex",
                gap: "1rem",
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <DatePickerWrapper>
                <label style={{ fontSize: "0.875rem", fontWeight: "500" }}>
                  From Date:
                </label>
                <DateButton
                  onClick={() => setShowFromDatePicker(!showFromDatePicker)}
                >
                  <Calendar size={16} />
                  <DateDisplay>{format(fromDate, "yyyy-MM-dd")}</DateDisplay>
                </DateButton>
                {showFromDatePicker && (
                  <SimpleDatePicker
                    selectedDate={fromDate}
                    onChange={(date) => {
                      setFromDate(date);
                      setShowFromDatePicker(false);
                    }}
                    onClose={() => setShowFromDatePicker(false)}
                  />
                )}
              </DatePickerWrapper>

              <DatePickerWrapper>
                <label style={{ fontSize: "0.875rem", fontWeight: "500" }}>
                  To Date:
                </label>
                <DateButton
                  onClick={() => setShowToDatePicker(!showToDatePicker)}
                >
                  <Calendar size={16} />
                  <DateDisplay>{format(toDate, "yyyy-MM-dd")}</DateDisplay>
                </DateButton>
                {showToDatePicker && (
                  <SimpleDatePicker
                    selectedDate={toDate}
                    onChange={(date) => {
                      setToDate(date);
                      setShowToDatePicker(false);
                    }}
                    onClose={() => setShowToDatePicker(false)}
                  />
                )}
              </DatePickerWrapper>
            </div>
          </Header>

          <FilterContainer>
            <BarcodeSearchWrapper>
              <SearchContainer style={{ flex: 1, minWidth: 0, maxWidth: "none" }}>
                <SearchIcon>
                  <Search size={16} />
                </SearchIcon>
                <SearchInput
                  type="text"
                  placeholder="Barcode, Patient name, ID"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </SearchContainer>
              <StepButton
                type="button"
                title="Decrement barcode number"
                onClick={() => handleBarcodeStep(-1)}
              >
                −
              </StepButton>
              <StepButton
                type="button"
                title="Increment barcode number"
                onClick={() => handleBarcodeStep(1)}
              >
                +
              </StepButton>
            </BarcodeSearchWrapper>

            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <label style={{ fontSize: "0.875rem", fontWeight: "500" }}>
                Status Filter:
              </label>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="Emergency">Emergency</option>
                <option value="Normal">Normal</option>
              </Select>
            </div>

            <div
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
            >
              <label style={{ fontSize: "0.875rem", fontWeight: "500" }}>
                OP/IP:
              </label>
              <Select
                value={opIpFilter}
                onChange={(e) => setopIPFilter(e.target.value)}
              >
                <option value="All">All</option>
                <option value="OP">OP</option>
                <option value="IP">IP</option>
              </Select>
            </div>
          </FilterContainer>

          {loading ? (
            <EmptyState>
              <div>Loading patients...</div>
            </EmptyState>
          ) : error ? (
            <Alert error="true">
              <AlertCircle size={16} />
              Error: {error}
            </Alert>
          ) : (
            <>
              {filteredPatients.length > 0 ? (
                <div style={{ overflowX: "auto", marginTop: "1.5rem" }}>
                  <Table>
                    <thead>
                      <tr>
                        <Th>Patient ID</Th>
                        <Th>OP/IP</Th>
                        <Th>Patient Name</Th>
                        <Th>Barcode ID</Th>
                        <Th>Age</Th>
                        <Th>Status</Th>
                        <Th>Tests</Th>
                        <Th>Actions</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPatients.map((patient) => (
                        <Tr key={`${patient.patient_id}-${patient.barcode}`}>
                          <Td>{patient.patient_id}</Td>
                          <Td>{patient.opiptype}</Td>
                          <Td>{patient.patientname}</Td>
                          <Td>{patient.barcode}</Td>
                          <Td>{patient.age}</Td>
                          <Td>
                            {patient.is_emergency ? (
                              <EmergencyBadge emergency>
                                <AlertCircle size={12} />
                                Emergency
                              </EmergencyBadge>
                            ) : (
                              <EmergencyBadge normal>
                                <CheckCircle size={12} />
                                Normal
                              </EmergencyBadge>
                            )}
                          </Td>
                          <Td>
                            {patient.testdetails &&
                              patient.testdetails.length > 0
                              ? patient.testdetails
                                .map(
                                  (test) => test.testname || test.test_name,
                                )
                                .join(", ") || "No tests"
                              : "No tests"}
                          </Td>
                          <Td>
                            <Button
                              primary
                              onClick={() =>
                                openModal(patient.patient_id, patient.barcode)
                              }
                            >
                              View Sample Status
                            </Button>
                          </Td>
                        </Tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <EmptyState>
                  <EmptyStateText>
                    No patients with pending tests found for the selected date.
                  </EmptyStateText>
                </EmptyState>
              )}
            </>
          )}
          <div
            style={{
              padding: "1rem 1.5rem",
              textAlign: "right",
              color: theme.colors.textLight,
              fontSize: "0.875rem",
              borderTop: `1px solid ${theme.colors.border}`,
            }}
          >
            Showing {filteredPatients.length}{" "}
            {filteredPatients.length === 1 ? "entry" : "entries"}
          </div>
        </Card>

        {showModal && selectedPatientId && selectedBarcode && (
          <Modal>
            <ModalContent>
              <ModalHeader>
                <ModalTitle>
                  {getCurrentPatient()?.patientname || "Patient"} - Test Details
                </ModalTitle>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    flexWrap: "wrap",
                  }}
                >
                  <ShortcutHintBar>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        fontWeight: 600,
                      }}
                    >
                      <Keyboard size={15} /> Shortcuts:
                    </span>
                    <ShortcutBadge>
                      <Kbd>Shift + A</Kbd> Select All
                    </ShortcutBadge>
                    <span style={{ color: "#a5b4fc" }}>•</span>
                    <ShortcutBadge>
                      <Kbd>Shift + S</Kbd> Save
                    </ShortcutBadge>
                  </ShortcutHintBar>
                  <CloseButton
                    onClick={closeModal}
                    data-modal-close="true"
                    title="Close modal (Esc)"
                  >
                    <X size={20} />
                  </CloseButton>
                </div>
              </ModalHeader>

              {error && (
                <Alert error="true">
                  <AlertCircle size={16} />
                  {error}
                </Alert>
              )}

              {successMessage && (
                <Alert success="true">
                  <CheckCircle size={16} />
                  {successMessage}
                </Alert>
              )}

              {getCurrentPatient() && (
                <div>
                  <div style={{ marginBottom: "1rem" }}>
                    <strong>Patient ID:</strong>{" "}
                    {getCurrentPatient().patient_id} | <strong>Barcode:</strong>{" "}
                    {getCurrentPatient().barcode} | <strong>Age:</strong>{" "}
                    {getCurrentPatient().age} | <strong>Gender:</strong>{" "}
                    {getCurrentPatient().gender || "N/A"} |{" "}
                    <strong>Current Date & Time:</strong> {currentDateTime} |{" "}
                    <strong>Technician Name:</strong> {storedName || "N/A"}
                  </div>

                  <div style={{ overflowX: "auto" }}>
                    <Table>
                      <thead>
                        <tr>
                          <Th>Sl.No</Th>
                          <Th>Test Name</Th>
                          <Th>TAT</Th>
                          <Th>Container Type</Th>
                          <Th>Department</Th>
                          <Th>Status</Th>
                          <Th>Remarks</Th>
                          <Th title="Select all (Shift + A)">
                            <Checkbox
                              checked={
                                currentPatientTests.length > 0 &&
                                currentPatientTests.every((test) =>
                                  selectedTests.includes(test.test_id),
                                )
                              }
                              onChange={selectAllTests}
                              disabled={isSaving || isSaved}
                            />
                          </Th>
                          <Th>Sample Collector</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentPatientTests.map((test, index) => (
                          <Tr key={test.test_id}>
                            <Td>{index + 1}</Td>
                            <Td>{test.testname || test.test_name}</Td>
                            <Td>
                              {test.TAT_Time || test.tat_time ? (
                                <TatBadge>{test.TAT_Time || test.tat_time}</TatBadge>
                              ) : (
                                "N/A"
                              )}
                            </Td>
                            <Td>
                              {test.container ||
                                test.collection_container ||
                                "N/A"}
                            </Td>
                            <Td>{test.department || "N/A"}</Td>
                            <Td>
                              <Select
                                value={test.status || "Pending"}
                                onChange={(e) =>
                                  handleStatusChange(
                                    test.test_id,
                                    e.target.value,
                                  )
                                }
                                disabled={isSaving || isSaved}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Sample Collected">
                                  Collected
                                </option>
                                <option value="Cancelled">Cancelled</option>
                              </Select>
                            </Td>
                            <Td>
                              {test.status === "Cancelled" && (
                                <Textarea
                                  value={remarks[test.test_id] || ""}
                                  onChange={(e) =>
                                    handleRemarksChange(
                                      test.test_id,
                                      e.target.value,
                                    )
                                  }
                                  placeholder="Enter cancellation remarks"
                                  disabled={isSaving || isSaved}
                                />
                              )}
                            </Td>
                            <Td>
                              <Checkbox
                                checked={selectedTests.includes(test.test_id)}
                                onChange={() => toggleSelectTest(test.test_id)}
                                disabled={isSaving || isSaved}
                              />
                            </Td>
                            <Td>{storedName || "N/A"}</Td>
                          </Tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>

                  <ButtonGroup>
                    <Button
                      success
                      onClick={saveAllTestsForPatient}
                      disabled={isSaving || isSaved}
                      title="Save (Shift + S)"
                    >
                      <Check size={16} />
                      {isSaving ? "Saving..." : isSaved ? "Saved" : "Save"}
                      <Kbd
                        style={{
                          marginLeft: "0.35rem",
                          background: "rgba(255, 255, 255, 0.2)",
                          color: "white",
                          borderColor: "rgba(255, 255, 255, 0.35)",
                          boxShadow: "none",
                        }}
                      >
                        Shift + S
                      </Kbd>
                    </Button>
                  </ButtonGroup>
                </div>
              )}
            </ModalContent>
          </Modal>
        )}
      </Container>
    </ThemeProvider>
  );
};

export default HmsSampleStatus;
