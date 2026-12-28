import React, { useState } from 'react';
import {
  Plus,
  GraduationCap,
  FolderKanban,
  CalendarClock,
  Eye,
  Edit,
  Trash2,
  X,
  IndianRupee,
  Clock3,
  PlayCircle,
  CheckCircle2,
  History
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { DropdownMenu, DropdownItem } from '../../components/ui/DropdownMenu';
import DataTable from '../../components/tables/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { TableSkeleton } from '../../components/feedback/LoadingSkeleton';
import ErrorState from '../../components/feedback/ErrorState';
import { toast } from 'sonner';
import PhoneInput from '../../components/forms/PhoneInput';
import NumberInput from '../../components/forms/NumberInput';
import { normalizeStoredPhone } from '../../utils/formValidation';

const initialForm = {
  studentName: '',
  collegeName: '',
  course: '',
  email: '',
  phone: '',
  leadSource: 'Website',
  projectTitle: '',
  projectDomain: '',
  estimatedBudget: '',
  status: 'New',
  priority: 'Medium',
  nextFollowUp: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  followUpTime: '10:00',
  followUpType: 'Call',
  notes: ''
};

const getProjectStatus = (student) => {
  const project = student?.assignedProject;
  if (!project) return null;
  if (project.projectStatus) return project.projectStatus;
  if (project.status === 'Completed') return 'Finished';
  if (project.status === 'Planning') return 'Pending';
  return 'Working';
};

const projectStatusClasses = {
  Pending: 'bg-warning/10 text-warning',
  Working: 'bg-primary/10 text-primary',
  Finished: 'bg-success/10 text-success'
};

export default function Students() {
  const queryClient = useQueryClient();
  const [showFormModal, setShowFormModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [viewingStudentId, setViewingStudentId] = useState(null);
  const [projectTargetStudent, setProjectTargetStudent] = useState(null);
  const [projectStatusTarget, setProjectStatusTarget] = useState(null);
  const [projectStatusValue, setProjectStatusValue] = useState('Pending');
  const [projectStatusRemarks, setProjectStatusRemarks] = useState('');
  const [confirmProjectCompletion, setConfirmProjectCompletion] = useState(false);
  const [tableParams, setTableParams] = useState({ search: '', status: '', page: 1, limit: 10 });
  const [formData, setFormData] = useState(initialForm);
  const [projectForm, setProjectForm] = useState({
    projectTitle: '',
    projectDomain: '',
    estimatedBudget: '',
    followUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    followUpTime: '10:00',
    followUpType: 'Call',
    notes: ''
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['students', tableParams],
    queryFn: async () => {
      const res = await api.get('/students', { params: tableParams });
      return res;
    }
  });

  const { data: statsData } = useQuery({
    queryKey: ['studentStats'],
    queryFn: async () => {
      const res = await api.get('/students/stats');
      return res.data || {};
    }
  });

  const {
    data: projectStatsData,
    isLoading: projectStatsLoading,
    isError: projectStatsError,
    refetch: refetchProjectStats
  } = useQuery({
    queryKey: ['studentProjectStats'],
    queryFn: async () => {
      const res = await api.get('/students/project-stats');
      return res.data || {};
    }
  });

  const {
    data: projectHistoryData,
    isLoading: projectHistoryLoading,
    isError: projectHistoryError,
    refetch: refetchProjectHistory
  } = useQuery({
    queryKey: ['studentProjectHistory', projectStatusTarget?._id],
    queryFn: async () => {
      const res = await api.get(`/students/${projectStatusTarget._id}/project-history`);
      return res.data || {};
    },
    enabled: !!projectStatusTarget
  });

  const { data: detailData, isLoading: detailLoading } = useQuery({
    queryKey: ['studentDetail', viewingStudentId],
    queryFn: async () => {
      const res = await api.get(`/students/${viewingStudentId}`);
      return res.data || null;
    },
    enabled: !!viewingStudentId
  });

  const createMutation = useMutation({
    mutationFn: async (payload) => api.post('/students', payload),
    onSuccess: (res) => {
      toast.success(
        res?.followUp
          ? 'Student lead added and follow-up scheduled!'
          : 'Student lead created successfully!'
      );
      setShowFormModal(false);
      setFormData(initialForm);
      queryClient.invalidateQueries(['students']);
      queryClient.invalidateQueries(['studentStats']);
      queryClient.invalidateQueries(['studentProjectStats']);
      queryClient.invalidateQueries(['followups']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create student lead')
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }) => api.put(`/students/${id}`, payload),
    onSuccess: () => {
      toast.success('Student lead updated successfully!');
      setShowFormModal(false);
      setEditingStudent(null);
      setFormData(initialForm);
      queryClient.invalidateQueries(['students']);
      queryClient.invalidateQueries(['studentStats']);
      queryClient.invalidateQueries(['studentProjectStats']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update student lead')
  });

  const assignProjectMutation = useMutation({
    mutationFn: async ({ id, payload }) => api.post(`/students/${id}/project-followup`, payload),
    onSuccess: () => {
      toast.success('Project assigned and added to Follow-ups!');
      setShowProjectModal(false);
      setProjectTargetStudent(null);
      queryClient.invalidateQueries(['students']);
      queryClient.invalidateQueries(['studentStats']);
      queryClient.invalidateQueries(['studentProjectStats']);
      queryClient.invalidateQueries(['followups']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to assign project')
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => api.delete(`/students/${id}`),
    onSuccess: () => {
      toast.success('Student lead deleted');
      queryClient.invalidateQueries(['students']);
      queryClient.invalidateQueries(['studentStats']);
      queryClient.invalidateQueries(['studentProjectStats']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete student lead')
  });

  const projectStatusMutation = useMutation({
    mutationFn: async ({ id, projectStatus, remarks }) =>
      api.patch(`/students/${id}/project-status`, { projectStatus, remarks }),
    onSuccess: () => {
      toast.success('Student project status updated successfully');
      setProjectStatusTarget(null);
      setProjectStatusRemarks('');
      setConfirmProjectCompletion(false);
      queryClient.invalidateQueries(['students']);
      queryClient.invalidateQueries(['studentProjectStats']);
      queryClient.invalidateQueries(['studentDetail']);
      queryClient.invalidateQueries(['projects']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update project status')
  });

  const students = data?.data || [];
  const studentPagination = data?.pagination;

  const openCreateModal = () => {
    setEditingStudent(null);
    setFormData(initialForm);
    setShowFormModal(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setFormData({
      studentName: student.studentName || '',
      collegeName: student.collegeName || '',
      course: student.course || '',
      email: student.email || '',
      phone: normalizeStoredPhone(student.phone),
      leadSource: student.leadSource || 'Website',
      projectTitle: student.projectTitle || '',
      projectDomain: student.projectDomain || '',
      estimatedBudget: student.estimatedFee ?? student.estimatedBudget ?? '',
      status: student.status || 'New',
      priority: student.priority || 'Medium',
      nextFollowUp: student.nextFollowUp ? new Date(student.nextFollowUp).toISOString().split('T')[0] : '',
      followUpTime: '10:00',
      followUpType: 'Call',
      notes: student.notes || ''
    });
    setShowFormModal(true);
  };

  const openProjectModal = (student) => {
    setProjectTargetStudent(student);
    setProjectForm({
      projectTitle: student.projectTitle || '',
      projectDomain: student.projectDomain || '',
      estimatedBudget: student.estimatedFee ?? student.estimatedBudget ?? '',
      followUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      followUpTime: '10:00',
      followUpType: 'Call',
      notes: ''
    });
    setShowProjectModal(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.studentName.trim()) {
      toast.error('Student Name is required');
      return;
    }
    if (editingStudent) {
      updateMutation.mutate({ id: editingStudent._id, payload: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleProjectSubmit = (e) => {
    e.preventDefault();
    if (!projectForm.projectTitle.trim()) {
      toast.error('Project Title is required');
      return;
    }
    assignProjectMutation.mutate({ id: projectTargetStudent._id, payload: projectForm });
  };

  const openProjectStatusModal = (student) => {
    setProjectStatusTarget(student);
    setProjectStatusValue(getProjectStatus(student) || 'Pending');
    setProjectStatusRemarks('');
    setConfirmProjectCompletion(false);
  };

  const submitProjectStatus = () => {
    if (!projectStatusTarget) return;
    projectStatusMutation.mutate({
      id: projectStatusTarget._id,
      projectStatus: projectStatusValue,
      remarks: projectStatusRemarks
    });
  };

  const assignedProjectsCount = statsData?.studentProjects ?? students.filter((s) => !!s.projectTitle).length;
  const pendingFollowUpCount = statsData?.activeFollowUps ?? students.filter((s) => s.nextFollowUp && s.status !== 'Completed' && s.status !== 'Dropped').length;
  const totalFeePipeline = statsData?.feePipeline ?? students.reduce((acc, s) => acc + (Number(s.estimatedFee ?? s.estimatedBudget) || 0), 0);
  const totalStudents = statsData?.totalStudents ?? students.length;
  const projectStats = projectStatsData || {};

  const handleServerExport = async () => {
    const response = await api.get('/students/export', {
      params: {
        search: tableParams.search,
        status: tableParams.status,
        projectStatus: tableParams.projectStatus
      },
      responseType: 'blob'
    });
    const blob = response instanceof Blob ? response : new Blob([response]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student-leads.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const columns = [
    {
      header: 'Student ID',
      accessor: 'studentId',
      cell: (row) => <span className="font-mono text-xs font-semibold text-primary">{row.studentId || '—'}</span>
    },
    {
      header: 'Student Name',
      accessor: 'studentName',
      cell: (row) => (
        <div>
          <p className="font-semibold text-navy">{row.studentName}</p>
          <p className="text-xs text-text-muted">{row.collegeName || 'No college specified'}</p>
        </div>
      )
    },
    {
      header: 'Course / Branch',
      accessor: 'course',
      cell: (row) => row.course || '—'
    },
    {
      header: 'Project',
      accessor: 'projectTitle',
      cell: (row) =>
        row.projectTitle ? (
          <div>
            <p className="font-medium text-navy">{row.projectTitle}</p>
            {row.projectDomain && <p className="text-xs text-text-muted">{row.projectDomain}</p>}
          </div>
        ) : (
          <span className="text-xs text-text-muted">Not assigned</span>
        )
    },
    {
        header: 'Project Status',
        accessor: 'assignedProject',
        cell: (row) => {
          const status = getProjectStatus(row);
          return status
            ? <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${projectStatusClasses[status] || 'bg-muted-bg text-navy'}`}>{status}</span>
            : <span className="text-xs text-text-muted">—</span>;
        }
    },
    {
      header: 'Contact',
      accessor: 'phone',
      cell: (row) => (
        <div className="text-xs">
          <p className="text-text font-medium">{row.phone || '—'}</p>
          <p className="text-text-muted">{row.email || '—'}</p>
        </div>
      )
    },
    {
      header: 'Next Follow-up',
      accessor: 'nextFollowUp',
      cell: (row) =>
        row.nextFollowUp ? (
          <span className="text-xs font-medium text-navy">
            {new Date(row.nextFollowUp).toLocaleDateString()}
          </span>
        ) : (
          <span className="text-xs text-text-muted">—</span>
        )
    },
    {
      header: 'Fee (₹)',
      accessor: 'estimatedBudget',
      cell: (row) => (
        <span className="font-mono text-xs font-semibold text-navy">
          ₹{(Number(row.estimatedFee ?? row.estimatedBudget) || 0).toLocaleString('en-IN')}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      cell: (row) => {
        const s = row.status || 'New';
        const badge =
          s === 'Completed'
            ? 'bg-success/10 text-success'
            : s === 'Project Assigned' || s === 'In Progress'
            ? 'bg-primary/10 text-primary'
            : s === 'Dropped'
            ? 'bg-danger/10 text-danger'
            : 'bg-muted-bg text-navy';
        return <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${badge}`}>{s}</span>;
      }
    }
  ];

  const columnsWithActions = [
    ...columns,
    {
      header: 'Actions',
      cell: (row) => (
        <DropdownMenu>
          <DropdownItem icon={Eye} onClick={() => setViewingStudentId(row._id)}>
            View Details
          </DropdownItem>
          <DropdownItem icon={FolderKanban} onClick={() => openProjectModal(row)}>
            Project &amp; Follow-up
          </DropdownItem>
          {row.assignedProject && (
            <DropdownItem icon={History} onClick={() => openProjectStatusModal(row)}>
              Update Project Status
            </DropdownItem>
          )}
          <DropdownItem icon={Edit} onClick={() => openEditModal(row)}>
            Edit Student
          </DropdownItem>
          <DropdownItem
            icon={Trash2}
            danger
            onClick={() => {
              if (window.confirm(`Delete student "${row.studentName}"?`)) {
                deleteMutation.mutate(row._id);
              }
            }}
          >
            Delete
          </DropdownItem>
        </DropdownMenu>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-navy">
            Students
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Manage student leads, academic projects, and auto-scheduled follow-ups.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" /> Add Student Lead
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Total Students
            </CardTitle>
            <div className="h-9 w-9 rounded-lg bg-muted-bg flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary font-mono">{totalStudents}</div>
            <p className="text-xs text-text-muted mt-1">Active student leads</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Student Projects
            </CardTitle>
            <div className="h-9 w-9 rounded-lg bg-muted-bg flex items-center justify-center">
              <FolderKanban className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary font-mono">{assignedProjectsCount}</div>
            <p className="text-xs text-text-muted mt-1">Projects assigned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Active Follow-ups
            </CardTitle>
            <div className="h-9 w-9 rounded-lg bg-muted-bg flex items-center justify-center">
              <CalendarClock className="h-4 w-4 text-accent" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary font-mono">{pendingFollowUpCount}</div>
            <p className="text-xs text-text-muted mt-1">Synced with Follow-ups</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Fee Pipeline
            </CardTitle>
            <div className="h-9 w-9 rounded-lg bg-muted-bg flex items-center justify-center">
              <IndianRupee className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary font-mono">
              ₹{totalFeePipeline.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-text-muted mt-1">Estimated student fees</p>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-navy">Student Project Tracking</h2>
          <p className="text-xs text-text-muted mt-1">Counts include linked projects for active student leads.</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Projects', value: projectStats.totalProjects, icon: FolderKanban, color: 'text-primary' },
            { label: 'Working Projects', value: projectStats.workingProjects, icon: PlayCircle, color: 'text-primary' },
            { label: 'Pending Projects', value: projectStats.pendingProjects, icon: Clock3, color: 'text-warning' },
            { label: 'Finished Projects', value: projectStats.finishedProjects, icon: CheckCircle2, color: 'text-success' }
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-text-muted uppercase tracking-wider">{label}</CardTitle>
                <div className="h-9 w-9 rounded-lg bg-muted-bg flex items-center justify-center">
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold font-mono ${color}`}>
                  {projectStatsLoading ? '…' : projectStatsError ? '—' : (value ?? 0)}
                </div>
                <p className="text-xs text-text-muted mt-1">Student project records</p>
              </CardContent>
            </Card>
          ))}
        </div>
        {projectStatsError && (
          <p className="text-sm text-danger">
            Project statistics could not be loaded.{' '}
            <button type="button" className="font-semibold underline" onClick={() => refetchProjectStats()}>
              Retry
            </button>
          </p>
        )}
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <label htmlFor="student-project-status-filter" className="text-xs font-semibold text-text-muted">
          Project status
        </label>
        <select
          id="student-project-status-filter"
          value={tableParams.projectStatus || ''}
          onChange={(event) => setTableParams((current) => ({
            ...current,
            projectStatus: event.target.value,
            page: 1
          }))}
          className="h-9 w-full sm:w-52 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
        >
          <option value="">All project statuses</option>
          <option value="Pending">Pending</option>
          <option value="Working">Working</option>
          <option value="Finished">Finished</option>
        </select>
      </div>

      {isLoading && <TableSkeleton />}
      {isError && <ErrorState title="Failed to load student leads" onRetry={refetch} />}
      {!isLoading && !isError && (
        <DataTable
          columns={columnsWithActions}
          data={students}
          reportName="Student_Leads"
          onRowClick={(row) => setViewingStudentId(row._id)}
          serverSide
          pagination={studentPagination}
          onServerParamsChange={(changes) => setTableParams((current) => ({ ...current, ...changes }))}
          onServerExport={handleServerExport}
        />
      )}

      {/* Add / Edit Student Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-semibold text-navy">
                {editingStudent ? 'Edit Student Lead' : 'Add Student Lead'}
              </h2>
              <button onClick={() => setShowFormModal(false)} className="text-text-muted hover:text-navy">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-5 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Student Name</label>
                  <input
                    required
                    value={formData.studentName}
                    onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">College / Institute</label>
                  <input
                    value={formData.collegeName}
                    onChange={(e) => setFormData({ ...formData, collegeName: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="e.g. RV College of Engineering"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Course / Branch</label>
                  <input
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="e.g. B.E. CSE / MCA"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Phone</label>
                  <PhoneInput
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="9876543210"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Email</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="student@college.edu"
                  />
                </div>
              </div>

              {/* Project Section */}
              <div className="p-4 rounded-xl bg-muted-bg/60 border border-border space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy">
                  Student Project Details (Auto-adds to Follow-ups)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-medium text-text-muted block mb-1">Project Title</label>
                    <input
                      value={formData.projectTitle}
                      onChange={(e) => setFormData({ ...formData, projectTitle: e.target.value })}
                      className="w-full h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                      placeholder="e.g. AI Attendance Portal"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-text-muted block mb-1">Domain / Tech</label>
                    <input
                      value={formData.projectDomain}
                      onChange={(e) => setFormData({ ...formData, projectDomain: e.target.value })}
                      className="w-full h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                      placeholder="e.g. MERN / Python AI"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-text-muted block mb-1">Fee (₹)</label>
                    <NumberInput
                      min="0"
                      value={formData.estimatedBudget}
                      onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                      className="w-full h-9 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Lead Source</label>
                  <select
                    value={formData.leadSource}
                    onChange={(e) => setFormData({ ...formData, leadSource: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                  >
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="College Workshop">College Workshop</option>
                    <option value="Instagram">Instagram</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Walk-in">Walk-in</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Project Assigned">Project Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Dropped">Dropped</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {!editingStudent && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-navy block mb-1">Follow-up Date</label>
                    <input
                      type="date"
                      value={formData.nextFollowUp}
                      onChange={(e) => setFormData({ ...formData, nextFollowUp: e.target.value })}
                      className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-navy block mb-1">Follow-up Time</label>
                    <input
                      type="time"
                      value={formData.followUpTime}
                      onChange={(e) => setFormData({ ...formData, followUpTime: e.target.value })}
                      className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-navy block mb-1">Follow-up Type</label>
                    <select
                      value={formData.followUpType}
                      onChange={(e) => setFormData({ ...formData, followUpType: e.target.value })}
                      className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    >
                      <option value="Call">Call</option>
                      <option value="Meeting">Meeting</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Demo">Demo</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-navy block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface p-3 text-sm text-text focus:outline-none focus:border-primary"
                  placeholder="Requirements, deadlines, or remarks..."
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-border">
                <Button type="button" variant="outline" onClick={() => setShowFormModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={createMutation.isPending || updateMutation.isPending}>
                  {editingStudent ? 'Save Changes' : 'Save Student Lead'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Project & Auto-Add to Follow-up Modal */}
      {showProjectModal && projectTargetStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-navy">Assign Project &amp; Follow-up</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  {projectTargetStudent.studentName} ({projectTargetStudent.studentId})
                </p>
              </div>
              <button onClick={() => setShowProjectModal(false)} className="text-text-muted hover:text-navy">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleProjectSubmit} className="p-5 space-y-4 text-sm">
              <div>
                <label className="text-xs font-semibold text-navy block mb-1">Project Title</label>
                <input
                  required
                  value={projectForm.projectTitle}
                  onChange={(e) => setProjectForm({ ...projectForm, projectTitle: e.target.value })}
                  className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                  placeholder="e.g. Smart Campus Management App"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Domain / Tech</label>
                  <input
                    value={projectForm.projectDomain}
                    onChange={(e) => setProjectForm({ ...projectForm, projectDomain: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="React / Node / ML"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Project Fee (₹)</label>
                  <NumberInput
                    min="0"
                    value={projectForm.estimatedBudget}
                    onChange={(e) => setProjectForm({ ...projectForm, estimatedBudget: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Follow-up Date</label>
                  <input
                    type="date"
                    required
                    value={projectForm.followUpDate}
                    onChange={(e) => setProjectForm({ ...projectForm, followUpDate: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-2 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Time</label>
                  <input
                    type="time"
                    value={projectForm.followUpTime}
                    onChange={(e) => setProjectForm({ ...projectForm, followUpTime: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-2 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-navy block mb-1">Type</label>
                  <select
                    value={projectForm.followUpType}
                    onChange={(e) => setProjectForm({ ...projectForm, followUpType: e.target.value })}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-2 text-xs text-text focus:outline-none focus:border-primary"
                  >
                    <option value="Call">Call</option>
                    <option value="Meeting">Meeting</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Demo">Demo</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-navy block mb-1">Follow-up Notes</label>
                <textarea
                  rows={2}
                  value={projectForm.notes}
                  onChange={(e) => setProjectForm({ ...projectForm, notes: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface p-3 text-sm text-text focus:outline-none focus:border-primary"
                  placeholder="Project discussion agenda..."
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2 border-t border-border">
                <Button type="button" variant="outline" onClick={() => setShowProjectModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={assignProjectMutation.isPending}>
                  Save &amp; Add Follow-up
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update project status and view project history */}
      {projectStatusTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-navy">Update Project Status</h2>
                <p className="text-xs text-text-muted mt-0.5">
                  {projectStatusTarget.studentName} ({projectStatusTarget.studentId})
                </p>
                <p className="text-xs text-text-muted">
                  {projectStatusTarget.projectTitle || projectStatusTarget.assignedProject?.projectName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProjectStatusTarget(null)}
                className="text-text-muted hover:text-navy"
                aria-label="Close project status"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              className="p-5 space-y-4 text-sm"
              onSubmit={(event) => {
                event.preventDefault();
                if (projectStatusValue === 'Finished') setConfirmProjectCompletion(true);
                else submitProjectStatus();
              }}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="student-project-status" className="text-xs font-semibold text-navy block mb-1">Project status</label>
                  <select
                    id="student-project-status"
                    value={projectStatusValue}
                    onChange={(event) => setProjectStatusValue(event.target.value)}
                    className="w-full h-10 rounded-lg border border-border bg-surface px-3 text-sm text-text focus:outline-none focus:border-primary"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Working">Working</option>
                    <option value="Finished">Finished</option>
                  </select>
                </div>
                <div className="rounded-lg bg-muted-bg/60 border border-border p-3">
                  <p className="text-xs text-text-muted">Current status</p>
                  <span className={`inline-flex mt-1 px-2.5 py-1 text-xs font-semibold rounded-full ${projectStatusClasses[getProjectStatus(projectStatusTarget)] || 'bg-muted-bg text-navy'}`}>
                    {getProjectStatus(projectStatusTarget) || 'Pending'}
                  </span>
                </div>
              </div>
              <div>
                <label htmlFor="student-project-remarks" className="text-xs font-semibold text-navy block mb-1">
                  Update remarks
                </label>
                <textarea
                  id="student-project-remarks"
                  rows={3}
                  maxLength={1000}
                  value={projectStatusRemarks}
                  onChange={(event) => setProjectStatusRemarks(event.target.value)}
                  className="w-full rounded-lg border border-border bg-surface p-3 text-sm text-text focus:outline-none focus:border-primary"
                  placeholder="Add project update or completion notes..."
                />
              </div>

              {projectHistoryLoading ? (
                <p className="text-xs text-text-muted">Loading project history...</p>
              ) : projectHistoryError ? (
                <p className="text-xs text-danger">
                  Project history could not be loaded.{' '}
                  <button type="button" className="font-semibold underline" onClick={() => refetchProjectHistory()}>
                    Retry
                  </button>
                </p>
              ) : (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-navy">
                    Project Status History ({projectHistoryData?.history?.length || 0})
                  </h3>
                  {projectHistoryData?.history?.length ? (
                    <div className="max-h-44 overflow-y-auto space-y-2">
                      {[...projectHistoryData.history].reverse().map((entry, index) => (
                        <div key={`${entry._id || entry.updatedAt || entry.changedAt}-${index}`} className="rounded-lg border border-border bg-muted-bg/40 p-3 text-xs">
                          <div className="flex flex-wrap justify-between gap-1">
                            <span className="font-semibold text-navy">
                              {entry.previousStatus || 'Created'} → {entry.newStatus || entry.projectStatus}
                            </span>
                            <span className="text-text-muted">
                              {(entry.updatedAt || entry.changedAt) ? new Date(entry.updatedAt || entry.changedAt).toLocaleString() : '—'}
                            </span>
                          </div>
                          <p className="text-text-muted mt-1">
                            {entry.updatedBy?.name || entry.changedBy?.name || 'CRM user'}{entry.remarks ? ` · ${entry.remarks}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-text-muted">No status changes recorded yet.</p>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-border pt-3">
                <Button type="button" variant="outline" onClick={() => setProjectStatusTarget(null)}>Cancel</Button>
                <Button
                  type="submit"
                  disabled={projectStatusValue === getProjectStatus(projectStatusTarget)}
                  isLoading={projectStatusMutation.isPending}
                >
                  Update Status
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmProjectCompletion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-xl">
            <h3 className="text-base font-semibold text-navy">Mark project as finished?</h3>
            <p className="mt-2 text-sm text-text-muted">
              This records the completion date and your account as the completing staff member.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmProjectCompletion(false)}>Go back</Button>
              <Button type="button" isLoading={projectStatusMutation.isPending} onClick={submitProjectStatus}>
                Confirm Finished
              </Button>
            </div>
          </div>
        </div>
      )}

      {viewingStudentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-surface border border-border rounded-xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-border flex justify-between items-center">
              <h2 className="text-lg font-semibold text-navy">Student Details</h2>
              <button onClick={() => setViewingStudentId(null)} className="text-text-muted hover:text-navy">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm">
              {detailLoading ? (
                <p className="text-text-muted">Loading student details...</p>
              ) : detailData ? (
                <>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-xs font-semibold text-primary">{detailData.studentId}</span>
                      <h3 className="text-xl font-bold text-navy">{detailData.studentName}</h3>
                      <p className="text-xs text-text-muted">
                        {detailData.collegeName || 'No college'} {detailData.course ? `• ${detailData.course}` : ''}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary">
                      {detailData.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-muted-bg/60 border border-border text-xs">
                    <div>
                      <span className="text-text-muted block">Phone</span>
                      <span className="font-semibold text-navy">{detailData.phone || '—'}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block">Email</span>
                      <span className="font-semibold text-navy">{detailData.email || '—'}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block">Project Title</span>
                      <span className="font-semibold text-navy">{detailData.projectTitle || 'Not assigned'}</span>
                    </div>
                    <div>
                      <span className="text-text-muted block">Project Status</span>
                      <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full font-semibold ${projectStatusClasses[getProjectStatus(detailData)] || 'bg-muted-bg text-navy'}`}>
                        {getProjectStatus(detailData) || 'Not assigned'}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted block">Fee</span>
                      <span className="font-semibold text-primary font-mono">
                        ₹{(Number(detailData.estimatedFee ?? detailData.estimatedBudget) || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted block">Project Completion Date</span>
                      <span className="font-semibold text-navy">
                        {detailData.assignedProject?.projectCompletedAt
                          ? new Date(detailData.assignedProject.projectCompletedAt).toLocaleDateString()
                          : '—'}
                      </span>
                    </div>
                  </div>

                  {detailData.assignedProject && (
                    <div className="rounded-xl border border-border bg-surface p-3.5 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold uppercase tracking-wider text-navy">Project Completion</h4>
                        <Button size="sm" variant="outline" onClick={() => openProjectStatusModal(detailData)}>
                          Update Project Status
                        </Button>
                      </div>
                      <p className="text-text-muted">
                        Completed by: <span className="font-medium text-navy">{detailData.assignedProject.projectCompletedBy?.name || '—'}</span>
                      </p>
                      {detailData.assignedProject.projectCompletionRemarks && (
                        <p className="text-text-muted">
                          Remarks: <span className="text-navy">{detailData.assignedProject.projectCompletionRemarks}</span>
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-navy">
                        Follow-up History ({detailData.followups?.length || 0})
                      </h4>
                      <Button size="sm" variant="outline" onClick={() => {
                        setViewingStudentId(null);
                        openProjectModal(detailData);
                      }}>
                        + Project &amp; Follow-up
                      </Button>
                    </div>
                    {detailData.followups?.length ? (
                      <div className="space-y-2">
                        {detailData.followups.map((f) => (
                          <div key={f._id} className="p-3 rounded-lg border border-border bg-surface text-xs flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-navy">
                                {f.followUpType} • {new Date(f.followUpDate).toLocaleDateString()} {f.followUpTime || ''}
                              </p>
                              <p className="text-text-muted mt-0.5">{f.notes || 'No notes'}</p>
                            </div>
                            <span className="px-2 py-0.5 rounded-full bg-muted-bg text-navy font-medium">
                              {f.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-text-muted">No follow-ups recorded yet.</p>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-text-muted">Student not found.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
