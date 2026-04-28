import { useEffect, useState } from 'react';
import { Student } from '../types';

const STORAGE_KEY = 'institute_students_data';

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setStudents(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse students data', e);
      }
    } else {
      // Add sample data if empty
      setStudents([
        {
          id: '1',
          name: 'Supriyo Paul',
          phone: '+91 98765 43210',
          riskLevel: 'HIGH',
          status: 'ACTIVE',
          unansweredCalls: 3,
          courseName: 'Full Stack Web Development',
          reasons: [],
          history: [
            { id: 'h1', timestamp: new Date(Date.now() - 86400000).toISOString(), outcome: 'UNANSWERED', note: 'Called in morning' },
            { id: 'h2', timestamp: new Date(Date.now() - 172800000).toISOString(), outcome: 'UNANSWERED', note: 'No response' },
            { id: 'h3', timestamp: new Date(Date.now() - 259200000).toISOString(), outcome: 'UNANSWERED', note: 'Switched off' },
          ],
          createdAt: new Date(Date.now() - 604800000).toISOString(),
          lastContactedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '2',
          name: 'Rahul Sharma',
          phone: '+91 88888 77777',
          riskLevel: 'LOW',
          status: 'ACTIVE',
          unansweredCalls: 0,
          courseName: 'Data Science Bootcamp',
          reasons: [],
          history: [
            { id: 'h4', timestamp: new Date(Date.now() - 43200000).toISOString(), outcome: 'ANSWERED', note: 'Will join tomorrow' },
          ],
          createdAt: new Date(Date.now() - 302400000).toISOString(),
          lastContactedAt: new Date(Date.now() - 43200000).toISOString(),
        }
      ]);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    }
  }, [students, isLoaded]);

  const addStudent = (student: Omit<Student, 'id' | 'createdAt' | 'unansweredCalls' | 'history' | 'lastContactedAt'> & { id?: string }) => {
    const newStudent: Student = {
      ...student,
      id: student.id || crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      unansweredCalls: 0,
      history: [],
    };
    setStudents((prev) => [newStudent, ...prev]);
  };

  const bulkAddStudents = (newStudentsData: (Omit<Student, 'id' | 'createdAt' | 'unansweredCalls' | 'history' | 'lastContactedAt'> & { id?: string })[]) => {
    const newStudents: Student[] = newStudentsData.map(data => ({
      ...data,
      id: data.id || crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      unansweredCalls: 0,
      history: [],
    }));
    setStudents((prev) => [...newStudents, ...prev]);
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => String(s.id) !== String(id)));
  };

  const bulkUpdate = (ids: string[], updates: Partial<Student>) => {
    const idSet = new Set(ids.map(String));
    setStudents((prev) =>
      prev.map((s) => (idSet.has(String(s.id)) ? { ...s, ...updates } : s))
    );
  };

  const bulkDelete = (ids: string[]) => {
    const idSet = new Set(ids.map(String));
    setStudents((prev) => prev.filter((s) => !idSet.has(String(s.id))));
  };

  const logCall = (studentId: string, outcome: Student['history'][0]['outcome'], note: string, engagementType?: Student['history'][0]['engagementType']) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;

        const newRecord = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          outcome,
          engagementType,
          note,
        };

        const history = [newRecord, ...s.history];
        let unansweredCalls = s.unansweredCalls;
        let riskLevel = s.riskLevel;

        if (outcome === 'UNANSWERED') {
          unansweredCalls += 1;
        } else if (outcome === 'ANSWERED' || outcome === 'WILL_COME' || outcome === 'ENGAGEMENT') {
          unansweredCalls = 0; // Reset if they answer or engage
        }

        // Automatic risk escalation
        if (unansweredCalls >= 3) {
          riskLevel = 'HIGH';
        } else if (unansweredCalls >= 1) {
          riskLevel = 'MEDIUM';
        } else if (outcome === 'WILL_COME') {
          riskLevel = 'LOW';
        }

        return {
          ...s,
          history,
          unansweredCalls,
          riskLevel,
          lastContactedAt: newRecord.timestamp,
        };
      })
    );
  };

  const bulkLogCall = (ids: string[], outcome: Student['history'][0]['outcome'], note: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (!ids.includes(s.id)) return s;

        const newRecord = {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          outcome,
          note,
        };

        const history = [newRecord, ...s.history];
        let unansweredCalls = s.unansweredCalls;
        let riskLevel = s.riskLevel;

        if (outcome === 'UNANSWERED') {
          unansweredCalls += 1;
        } else if (outcome === 'ANSWERED' || outcome === 'WILL_COME' || outcome === 'ENGAGEMENT') {
          unansweredCalls = 0;
        }

        if (unansweredCalls >= 3) {
          riskLevel = 'HIGH';
        } else if (unansweredCalls >= 1) {
          riskLevel = 'MEDIUM';
        } else if (outcome === 'WILL_COME') {
          riskLevel = 'LOW';
        }

        return {
          ...s,
          history,
          unansweredCalls,
          riskLevel,
          lastContactedAt: newRecord.timestamp,
        };
      })
    );
  };

  return {
    students,
    addStudent,
    bulkAddStudents,
    updateStudent,
    deleteStudent,
    bulkUpdate,
    bulkDelete,
    logCall,
    bulkLogCall,
    isLoaded,
  };
}
