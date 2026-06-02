// --- CONFIGURAÇÃO E BANCO DE DADOS MOCK ---
const DB_KEYS = {
    USERS: 'sala_futuro_users',
    TASKS: 'sala_futuro_tasks',
    SUBMISSIONS: 'sala_futuro_submissions'
};

const defaultUsers = [
    { code: "111111", name: "Prof. Roberto", role: "professor", password: "123" },
    { code: "222222", name: "Gabriel Silva", role: "aluno", password: "123" },
    { code: "333333", name: "Mariana Souza", role: "aluno", password: "123" }
];

const defaultTasks = [
    {
        id: "task-1",
        title: "Resenha Crítica: Inteligência Artificial na Educação",
        description: "Escreva um texto dissertativo-argumentativo de no mínimo 15 linhas discutindo os impactos positivos e negativos das ferramentas de IA nas salas de aula modernas. Cite exemplos práticos.",
        due: "2026-06-15",
        createdBy: "111111"
    },
    {
        id: "task-2",
        title: "Problemas Práticos de Equação do 2º Grau",
        description: "Resolva as seguintes equações e explique o passo a passo:\n1) x² - 5x + 6 = 0\n2) 2x² - 8 = 0",
        due: "2026-06-10",
        createdBy: "111111"
    }
];

const defaultSubmissions = [
    {
        id: "sub-1",
        taskId: "task-2",
        studentCode: "222222",
        studentName: "Gabriel Silva",
        answer: "Para a primeira equação:\nx² - 5x + 6 = 0. Usando soma e produto:\nSoma = 5, Produto = 6. As raízes são 2 e 3.\n\nPara a segunda:\n2x² - 8 = 0 => 2x² = 8 => x² = 4 => x = 2 ou x = -2.",
        submittedAt: "2026-06-02",
        grade: 10,
        feedback: "Excelente! Demonstrou raciocínio claro e encontrou as respostas corretas de forma muito objetiva."
    },
    {
        id: "sub-2",
        taskId: "task-1",
        studentCode: "333333",
        studentName: "Mariana Souza",
        answer: "Na minha opinião, a IA ajuda muito os alunos a tirarem dúvidas fora do horário da aula. No entanto, ela também pode fazer com que os estudantes parem de pensar criticamente se apenas copiarem as respostas geradas automaticamente. O ideal é o professor integrar a tecnologia de forma guiada.",
        submittedAt: "2026-06-02",
        grade: null,
        feedback: null
    }
];

// Funções utilitárias do Banco de Dados
const db = {
    init() {
        if (!localStorage.getItem(DB_KEYS.USERS)) {
            localStorage.setItem(DB_KEYS.USERS, JSON.stringify(defaultUsers));
        }
        if (!localStorage.getItem(DB_KEYS.TASKS)) {
            localStorage.setItem(DB_KEYS.TASKS, JSON.stringify(defaultTasks));
        }
        if (!localStorage.getItem(DB_KEYS.SUBMISSIONS)) {
            localStorage.setItem(DB_KEYS.SUBMISSIONS, JSON.stringify(defaultSubmissions));
        }
    },
    get(key) {
        return JSON.parse(localStorage.getItem(key)) || [];
    },
    save(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }
};

// --- ESTADO GLOBAL DA APLICAÇÃO ---
const state = {
    currentUser: null,
    isRegistering: false,
    activeRole: 'aluno' // default para tela de auth
};

// Inicialização do Banco de Dados
db.init();

// --- DOM ELEMENTS ---
// Header & Global
const appHeader = document.getElementById('app-header');
const profileName = document.getElementById('profile-name');
const profileRole = document.getElementById('profile-role');
const profileRoleText = document.getElementById('profile-role-text');
const btnLogout = document.getElementById('btn-logout');

// Views
const viewAuth = document.getElementById('view-auth');
const viewTeacher = document.getElementById('view-teacher');
const viewStudent = document.getElementById('view-student');

// Auth View Form Elements
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const roleSelector = document.getElementById('role-selector');
const roleStudent = document.getElementById('role-student');
const roleTeacher = document.getElementById('role-teacher');
const authForm = document.getElementById('auth-form');
const groupName = document.getElementById('group-name');
const groupCode = document.getElementById('group-code');
const groupConfirmPassword = document.getElementById('group-confirm-password');
const inputName = document.getElementById('input-name');
const inputCode = document.getElementById('input-code');
const inputPassword = document.getElementById('input-password');
const inputConfirmPassword = document.getElementById('input-confirm-password');
const btnAuthSubmit = document.getElementById('btn-auth-submit');
const codeRevealBox = document.getElementById('code-reveal-box');
const generatedCode = document.getElementById('generated-code');
const btnCodeContinue = document.getElementById('btn-code-continue');
const authFooterText = document.getElementById('auth-footer-text');
const authToggleLink = document.getElementById('auth-toggle-link');

// Teacher Dashboard Elements
const btnOpenCreateTaskModal = document.getElementById('btn-open-create-task-modal');
const teacherAssignmentsList = document.getElementById('teacher-assignments-list');
const teacherSubmissionsList = document.getElementById('teacher-submissions-list');
const teacherStudentList = document.getElementById('teacher-student-list');

// Student Dashboard Elements
const studentAssignmentsList = document.getElementById('student-assignments-list');
const studentStatAverage = document.getElementById('student-stat-average');
const studentStatGraded = document.getElementById('student-stat-graded');
const studentStatPending = document.getElementById('student-stat-pending');

// Modals
const modalCreateTask = document.getElementById('modal-create-task');
const formCreateTask = document.getElementById('form-create-task');

const modalSubmitTask = document.getElementById('modal-submit-task');
const formSubmitTask = document.getElementById('form-submit-task');
const submitModalTitle = document.getElementById('submit-modal-title');
const submitTaskId = document.getElementById('submit-task-id');
const submitTaskInstructions = document.getElementById('submit-task-instructions');
const submitAnswer = document.getElementById('submit-answer');

const modalGradeSubmission = document.getElementById('modal-grade-submission');
const formGradeSubmission = document.getElementById('form-grade-submission');
const gradeSubmissionId = document.getElementById('grade-submission-id');
const gradeStudentName = document.getElementById('grade-student-name');
const gradeTaskTitle = document.getElementById('grade-task-title');
const gradeAnswerContent = document.getElementById('grade-answer-content');
const gradeValue = document.getElementById('grade-value');
const gradeValueDisplay = document.getElementById('grade-value-display');
const gradeFeedback = document.getElementById('grade-feedback');


// --- NAVEGAÇÃO E ROTEAMENTO INTERNO ---
function showView(viewId) {
    // Esconder todas as views
    viewAuth.classList.remove('active');
    viewTeacher.classList.remove('active');
    viewStudent.classList.remove('active');
    
    // Esconder ou mostrar Header
    if (viewId === 'auth') {
        appHeader.style.display = 'none';
        viewAuth.classList.add('active');
    } else {
        appHeader.style.display = 'flex';
        
        // Atualizar dados do Header
        profileName.innerText = state.currentUser.name;
        profileRoleText.innerText = state.currentUser.role === 'professor' ? 'Professor' : 'Aluno';
        
        if (state.currentUser.role === 'professor') {
            profileRole.className = 'user-role'; // reset para cor roxa do professor
            viewTeacher.classList.add('active');
            renderTeacherDashboard();
        } else {
            profileRole.className = 'user-role student'; // adiciona classe de aluno (rosa)
            viewStudent.classList.add('active');
            renderStudentDashboard();
        }
    }
}

// --- CONTROLE DE MODAL ---
function openModal(modalEl) {
    modalEl.classList.add('active');
}

function closeModal(modalEl) {
    modalEl.classList.remove('active');
}

// Fechamento de modal via botões comuns ou cliques no overlay
document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', (e) => {
        const targetModalId = e.target.getAttribute('data-close');
        closeModal(document.getElementById(targetModalId));
    });
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            closeModal(overlay);
        }
    });
});


// --- LÓGICA DE AUTENTICAÇÃO E REGISTRO ---
// Alternância de abas Aluno / Professor na tela de Login/Cadastro
roleStudent.addEventListener('click', () => {
    if (state.isRegistering) {
        state.activeRole = 'aluno';
        roleStudent.classList.add('active');
        roleTeacher.classList.remove('active');
    } else {
        // No login, apenas atualiza visual
        state.activeRole = 'aluno';
        roleStudent.classList.add('active');
        roleTeacher.classList.remove('active');
    }
});

roleTeacher.addEventListener('click', () => {
    if (state.isRegistering) {
        state.activeRole = 'professor';
        roleTeacher.classList.add('active');
        roleStudent.classList.remove('active');
    } else {
        // No login, apenas atualiza visual
        state.activeRole = 'professor';
        roleTeacher.classList.add('active');
        roleStudent.classList.remove('active');
    }
});

// Alternância entre formulário de Login e Cadastro
authToggleLink.addEventListener('click', (e) => {
    e.preventDefault();
    state.isRegistering = !state.isRegistering;
    
    // Resetar campos
    authForm.reset();
    codeRevealBox.style.display = 'none';
    authForm.style.display = 'block';

    if (state.isRegistering) {
        authTitle.innerText = "Criar Nova Conta";
        authSubtitle.innerText = "Cadastre-se na Sala do Futuro para começar";
        groupName.style.display = "block";
        groupConfirmPassword.style.display = "block";
        groupCode.style.display = "none";
        btnAuthSubmit.innerText = "Criar Conta";
        authFooterText.innerText = "Já possui uma conta?";
        authToggleLink.innerText = "Entrar";
    } else {
        authTitle.innerText = "Entrar na Sala do Futuro";
        authSubtitle.innerText = "Acesse o portal acadêmico inteligente";
        groupName.style.display = "none";
        groupConfirmPassword.style.display = "none";
        groupCode.style.display = "block";
        btnAuthSubmit.innerText = "Entrar";
        authFooterText.innerText = "Não tem cadastro?";
        authToggleLink.innerText = "Criar conta";
    }
});

// Envio do formulário de autenticação (Login ou Cadastro)
authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const password = inputPassword.value;
    const users = db.get(DB_KEYS.USERS);
    
    if (state.isRegistering) {
        // --- PROCESSO DE CADASTRO ---
        const name = inputName.value.trim();
        const confirmPassword = inputConfirmPassword.value;
        
        if (!name) {
            alert("Por favor, preencha o seu nome.");
            return;
        }
        
        if (password !== confirmPassword) {
            alert("As senhas informadas não coincidem.");
            return;
        }
        
        // Gerar código único numérico de 6 dígitos
        let newCode = "";
        let isUnique = false;
        while (!isUnique) {
            newCode = Math.floor(100000 + Math.random() * 900000).toString();
            isUnique = !users.some(u => u.code === newCode);
        }
        
        // Salvar novo usuário
        const newUser = {
            code: newCode,
            name: name,
            role: state.activeRole,
            password: password
        };
        
        users.push(newUser);
        db.save(DB_KEYS.USERS, users);
        
        // Revelar o código gerado
        generatedCode.innerText = newCode;
        authForm.style.display = "none";
        codeRevealBox.style.display = "block";
        
    } else {
        // --- PROCESSO DE LOGIN ---
        const code = inputCode.value.trim();
        
        if (!code || !password) {
            alert("Por favor, preencha o código de acesso e a senha.");
            return;
        }
        
        const user = users.find(u => u.code === code);
        
        if (!user || user.password !== password) {
            alert("Código de acesso ou senha incorretos.");
            return;
        }
        
        // Login efetuado com sucesso
        state.currentUser = user;
        sessionStorage.setItem('sala_futuro_session', JSON.stringify(user));
        showView(user.role === 'professor' ? 'teacher' : 'student');
    }
});

// Fechar tela de sucesso do código e ir para login
btnCodeContinue.addEventListener('click', () => {
    state.isRegistering = false;
    authForm.reset();
    codeRevealBox.style.display = 'none';
    authForm.style.display = 'block';
    
    authTitle.innerText = "Entrar na Sala do Futuro";
    authSubtitle.innerText = "Acesse o portal acadêmico inteligente";
    groupName.style.display = "none";
    groupConfirmPassword.style.display = "none";
    groupCode.style.display = "block";
    btnAuthSubmit.innerText = "Entrar";
    authFooterText.innerText = "Não tem cadastro?";
    authToggleLink.innerText = "Criar conta";
});

// Logout
btnLogout.addEventListener('click', () => {
    state.currentUser = null;
    sessionStorage.removeItem('sala_futuro_session');
    showView('auth');
});


// --- LÓGICA DO PROFESSOR (TEACHER DASHBOARD) ---
btnOpenCreateTaskModal.addEventListener('click', () => {
    formCreateTask.reset();
    // Definir data mínima como hoje
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('task-due').min = today;
    openModal(modalCreateTask);
});

// Criar tarefa
formCreateTask.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-desc').value.trim();
    const due = document.getElementById('task-due').value;
    
    const tasks = db.get(DB_KEYS.TASKS);
    
    const newTask = {
        id: 'task-' + Date.now(),
        title,
        description,
        due,
        createdBy: state.currentUser.code
    };
    
    tasks.push(newTask);
    db.save(DB_KEYS.TASKS, tasks);
    
    closeModal(modalCreateTask);
    renderTeacherDashboard();
});

function renderTeacherDashboard() {
    const tasks = db.get(DB_KEYS.TASKS);
    const submissions = db.get(DB_KEYS.SUBMISSIONS);
    const allUsers = db.get(DB_KEYS.USERS);
    
    // 1. Renderizar lista de tarefas criadas
    if (tasks.length === 0) {
        teacherAssignmentsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>Nenhuma tarefa criada por você ainda. Clique em "Nova Tarefa" no topo para criar.</p>
            </div>
        `;
    } else {
        teacherAssignmentsList.innerHTML = tasks.map(task => {
            // Conta quantas respostas foram entregues e quantas foram avaliadas para esta tarefa
            const taskSubmissions = submissions.filter(s => s.taskId === task.id);
            const totalSubmissions = taskSubmissions.length;
            const gradedSubmissions = taskSubmissions.filter(s => s.grade !== null).length;
            
            return `
                <div class="assignment-card">
                    <div class="assignment-header">
                        <h4 class="assignment-title">${escapeHTML(task.title)}</h4>
                        <span class="assignment-date">📅 Entrega: ${formatDate(task.due)}</span>
                    </div>
                    <p class="assignment-body">${escapeHTML(task.description)}</p>
                    <div class="assignment-footer">
                        <span class="badge badge-neutral">${totalSubmissions} entrega(s) / ${gradedSubmissions} avaliada(s)</span>
                        <button class="btn btn-secondary" onclick="deleteTask('${task.id}')" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">Excluir</button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // 2. Renderizar respostas pendentes e avaliadas
    if (submissions.length === 0) {
        teacherSubmissionsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📥</div>
                <p>Nenhum aluno enviou respostas ainda.</p>
            </div>
        `;
    } else {
        teacherSubmissionsList.innerHTML = submissions.map(sub => {
            const task = tasks.find(t => t.id === sub.taskId);
            const taskTitle = task ? task.title : 'Tarefa Inexistente';
            const isGraded = sub.grade !== null;
            
            return `
                <div class="submission-card">
                    <div class="submission-header">
                        <div class="submission-student-info">
                            <span class="submission-student-name">${escapeHTML(sub.studentName)}</span>
                            <span class="submission-task-title">${escapeHTML(taskTitle)}</span>
                        </div>
                        <div>
                            ${isGraded 
                                ? `<span class="badge badge-success">Nota: ${sub.grade}/10</span>` 
                                : `<span class="badge badge-pending">Aguardando Avaliação</span>`
                            }
                        </div>
                    </div>
                    <div class="submission-answer">${escapeHTML(sub.answer)}</div>
                    
                    ${isGraded 
                        ? `<div style="font-size: 0.85rem; color: var(--text-secondary); background: rgba(16, 185, 129, 0.05); padding: 0.75rem; border-radius: var(--border-radius-md); border-left: 3px solid var(--success);">
                             <strong>Feedback:</strong> ${escapeHTML(sub.feedback || 'Sem feedback adicional.')}
                           </div>`
                        : `<button class="btn btn-primary" onclick="openGradeModal('${sub.id}')" style="padding: 0.5rem 1rem; font-size: 0.85rem;">Avaliar Resposta</button>`
                    }
                </div>
            `;
        }).join('');
    }

    // 3. Renderizar diretório de alunos cadastrados
    const students = allUsers.filter(u => u.role === 'aluno');
    if (students.length === 0) {
        teacherStudentList.innerHTML = `
            <div class="empty-state">
                <p>Nenhum aluno cadastrado no sistema.</p>
            </div>
        `;
    } else {
        teacherStudentList.innerHTML = students.map(student => `
            <div class="student-list-item">
                <span class="student-list-name">${escapeHTML(student.name)}</span>
                <span class="student-list-code">${student.code}</span>
            </div>
        `).join('');
    }
}

// Exclusão de tarefa pelo professor
window.deleteTask = function(taskId) {
    if (confirm("Tem certeza que deseja excluir esta tarefa? Isso também removerá as respostas enviadas a ela.")) {
        let tasks = db.get(DB_KEYS.TASKS);
        tasks = tasks.filter(t => t.id !== taskId);
        db.save(DB_KEYS.TASKS, tasks);
        
        let submissions = db.get(DB_KEYS.SUBMISSIONS);
        submissions = submissions.filter(s => s.taskId !== taskId);
        db.save(DB_KEYS.SUBMISSIONS, submissions);
        
        renderTeacherDashboard();
    }
};

// Abertura do modal de avaliação pelo professor
window.openGradeModal = function(submissionId) {
    const submissions = db.get(DB_KEYS.SUBMISSIONS);
    const tasks = db.get(DB_KEYS.TASKS);
    
    const submission = submissions.find(s => s.id === submissionId);
    if (!submission) return;
    
    const task = tasks.find(t => t.id === submission.taskId);
    
    gradeSubmissionId.value = submissionId;
    gradeStudentName.innerText = submission.studentName;
    gradeTaskTitle.innerText = task ? task.title : 'Tarefa Inexistente';
    gradeAnswerContent.innerText = submission.answer;
    
    // Resetar valores do form
    gradeValue.value = 10;
    gradeValueDisplay.innerText = "10";
    gradeFeedback.value = "";
    
    openModal(modalGradeSubmission);
};

// Enviar nota e feedback
formGradeSubmission.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submissionId = gradeSubmissionId.value;
    const grade = parseInt(gradeValue.value);
    const feedback = gradeFeedback.value.trim();
    
    const submissions = db.get(DB_KEYS.SUBMISSIONS);
    const subIndex = submissions.findIndex(s => s.id === submissionId);
    
    if (subIndex !== -1) {
        submissions[subIndex].grade = grade;
        submissions[subIndex].feedback = feedback;
        db.save(DB_KEYS.SUBMISSIONS, submissions);
    }
    
    closeModal(modalGradeSubmission);
    renderTeacherDashboard();
});


// --- LÓGICA DO ALUNO (STUDENT DASHBOARD) ---
function renderStudentDashboard() {
    const tasks = db.get(DB_KEYS.TASKS);
    const submissions = db.get(DB_KEYS.SUBMISSIONS);
    const studentCode = state.currentUser.code;
    
    // Obter submissões feitas por este aluno
    const studentSubmissions = submissions.filter(s => s.studentCode === studentCode);
    
    // Estatísticas
    const gradedSubs = studentSubmissions.filter(s => s.grade !== null);
    const totalGraded = gradedSubs.length;
    
    let average = 0;
    if (totalGraded > 0) {
        const sum = gradedSubs.reduce((acc, curr) => acc + curr.grade, 0);
        average = (sum / totalGraded).toFixed(1);
        studentStatAverage.innerText = average;
        
        // Aplicar classes de cor na média
        if (average >= 7) {
            studentStatAverage.style.color = "var(--success)";
        } else if (average >= 5) {
            studentStatAverage.style.color = "var(--warning)";
        } else {
            studentStatAverage.style.color = "var(--danger)";
        }
    } else {
        studentStatAverage.innerText = "-";
        studentStatAverage.style.color = "var(--text-primary)";
    }
    
    studentStatGraded.innerText = totalGraded;
    
    // Renderizar tarefas com seus respectivos status de envio
    if (tasks.length === 0) {
        studentAssignmentsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>Nenhuma tarefa cadastrada no momento. Ótimo trabalho!</p>
            </div>
        `;
        studentStatPending.innerText = "0";
    } else {
        let pendingCount = 0;
        
        studentAssignmentsList.innerHTML = tasks.map(task => {
            // Achar se o aluno já enviou essa tarefa
            const submission = studentSubmissions.find(s => s.taskId === task.id);
            
            let statusBadge = "";
            let actionBtn = "";
            let feedbackText = "";
            
            if (submission) {
                if (submission.grade !== null) {
                    statusBadge = `<span class="badge badge-success">Nota: ${submission.grade}/10</span>`;
                    feedbackText = `
                        <div style="margin-top: 1rem; font-size: 0.85rem; color: var(--text-secondary); background: rgba(16, 185, 129, 0.05); padding: 0.75rem; border-radius: var(--border-radius-md); border-left: 3px solid var(--success);">
                            <strong>Feedback do Professor:</strong> ${escapeHTML(submission.feedback || 'Sem comentários adicionais.')}
                        </div>
                    `;
                } else {
                    statusBadge = `<span class="badge badge-neutral">Enviado (Aguardando Nota)</span>`;
                }
            } else {
                pendingCount++;
                statusBadge = `<span class="badge badge-pending">Pendente</span>`;
                actionBtn = `<button class="btn btn-primary" onclick="openSubmitModal('${task.id}')" style="padding: 0.5rem 1rem; font-size: 0.85rem;">Entregar Resposta</button>`;
            }
            
            return `
                <div class="assignment-card student-card">
                    <div class="assignment-header">
                        <h4 class="assignment-title">${escapeHTML(task.title)}</h4>
                        <span class="assignment-date">📅 Limite: ${formatDate(task.due)}</span>
                    </div>
                    <p class="assignment-body">${escapeHTML(task.description)}</p>
                    
                    ${submission ? `
                        <div style="font-size: 0.85rem; color: var(--text-muted); background: rgba(255, 255, 255, 0.02); padding: 0.75rem; border-radius: var(--border-radius-md); margin-bottom: 0.5rem; max-height: 100px; overflow-y: auto;">
                            <strong>Minha Resposta:</strong><br>${escapeHTML(submission.answer)}
                        </div>
                    ` : ''}
                    
                    <div class="assignment-footer" style="margin-top: 0.5rem;">
                        ${statusBadge}
                        ${actionBtn}
                    </div>
                    ${feedbackText}
                </div>
            `;
        }).join('');
        
        studentStatPending.innerText = pendingCount;
    }
}

// Abertura do modal de entrega do trabalho pelo aluno
window.openSubmitModal = function(taskId) {
    const tasks = db.get(DB_KEYS.TASKS);
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    submitTaskId.value = taskId;
    submitModalTitle.innerText = `Entrega: ${task.title}`;
    submitTaskInstructions.innerText = task.description;
    submitAnswer.value = "";
    
    openModal(modalSubmitTask);
};

// Enviar resposta do aluno
formSubmitTask.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const taskId = submitTaskId.value;
    const answer = submitAnswer.value.trim();
    const submissions = db.get(DB_KEYS.SUBMISSIONS);
    
    const newSubmission = {
        id: 'sub-' + Date.now(),
        taskId,
        studentCode: state.currentUser.code,
        studentName: state.currentUser.name,
        answer,
        submittedAt: new Date().toISOString().split('T')[0],
        grade: null,
        feedback: null
    };
    
    submissions.push(newSubmission);
    db.save(DB_KEYS.SUBMISSIONS, submissions);
    
    closeModal(modalSubmitTask);
    renderStudentDashboard();
});


// --- AUXILIARES E UTILS ---
// Formatação de data (YYYY-MM-DD para DD/MM/YYYY)
function formatDate(dateString) {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length !== 3) return dateString;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Escapar caracteres HTML para evitar ataques XSS
function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}


// --- INICIALIZAÇÃO DA SESSÃO AO CARREGAR ---
window.addEventListener('DOMContentLoaded', () => {
    const savedSession = sessionStorage.getItem('sala_futuro_session');
    if (savedSession) {
        state.currentUser = JSON.parse(savedSession);
        showView(state.currentUser.role === 'professor' ? 'teacher' : 'student');
    } else {
        showView('auth');
    }
});
