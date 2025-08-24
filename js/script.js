let currentQuestion = 0;
let answers = [];

const startContainer = document.getElementById('start-container');
const questionContainer = document.getElementById('question-container');
const resultContainer = document.getElementById('result-container');

// 기본 조언 데이터 추가
const defaultAdvice = {
    CP: {
        description: "비판적이고 엄격한 부모의 역할을 주로 사용합니다. 원칙과 규칙을 중시하며, 책임감이 강하고 완벽주의적 성향을 보입니다.",
        issues: "너무 엄격하면 유연성이 부족해지고, 타인과의 갈등이 생길 수 있습니다.",
        growth: [
            "완벽주의를 조금 완화하여 더 유연한 사고를 기르기",
            "타인의 관점을 이해하려는 노력하기",
            "긍정적인 피드백을 주는 습관 기르기"
        ],
        relationship: [
            "상대방의 감정을 먼저 공감하기",
            "지시보다는 제안하는 방식으로 소통하기",
            "칭찬과 격려를 적극적으로 활용하기"
        ],
        goals: [
            "단계별 목표 설정으로 압박감 줄이기",
            "성취 과정에서의 학습에 집중하기"
        ]
    },
    NP: {
        description: "양육적이고 지지적인 부모의 역할을 주로 사용합니다. 타인을 돌보고 보호하는 데 능하며, 공감 능력이 뛰어납니다.",
        issues: "너무 많이 돌보려다 보면 자신의 필요를 소홀히 할 수 있고, 의존성을 조장할 수 있습니다.",
        growth: [
            "자신의 필요와 욕구도 소중히 여기기",
            "적절한 경계선 설정하기",
            "자신의 성장에도 시간 투자하기"
        ],
        relationship: [
            "상호 존중하는 관계 만들기",
            "지지와 함께 성장을 독려하기",
            "건강한 의존 관계 형성하기"
        ],
        goals: [
            "자신의 목표도 우선순위에 두기",
            "균형 잡힌 삶의 방향 설정하기"
        ]
    },
    A: {
        description: "객관적이고 이성적인 성인의 역할을 주로 사용합니다. 논리적 사고와 분석 능력이 뛰어나며, 사실에 기반한 판단을 합니다.",
        issues: "감정적 표현이 부족하여 인간관계에서 차갑게 보일 수 있고, 직관적 판단이 부족할 수 있습니다.",
        growth: [
            "감정 인식과 표현 능력 개발하기",
            "직관과 창의성 활용하기",
            "감정적 지능 향상하기"
        ],
        relationship: [
            "감정적 소통의 중요성 인식하기",
            "공감과 이해를 바탕으로 한 관계 형성하기",
            "논리와 감정의 균형 찾기"
        ],
        goals: [
            "감정적 만족도도 목표에 포함하기",
            "창의적 문제 해결 능력 개발하기"
        ]
    },
    FC: {
        description: "자유롭고 창의적인 어린이의 역할을 주로 사용합니다. 호기심이 많고 즉흥적이며, 창의성과 재미를 추구합니다.",
        issues: "책임감이 부족할 수 있고, 일상적인 업무나 규칙을 따르는 데 어려움을 겪을 수 있습니다.",
        growth: [
            "책임감과 계획성 개발하기",
            "장기적 관점에서의 사고 기르기",
            "자기 통제력 향상하기"
        ],
        relationship: [
            "타인의 감정과 상황 고려하기",
            "약속과 책임의 중요성 인식하기",
            "즉흥성과 계획의 균형 찾기"
        ],
        goals: [
            "단계별 계획 수립과 실행하기",
            "창의성을 실용적으로 활용하기"
        ]
    },
    AC: {
        description: "순응적이고 적응적인 어린이의 역할을 주로 사용합니다. 타인의 기대에 맞추려고 노력하며, 갈등을 피하는 경향이 있습니다.",
        issues: "자신의 의견을 표현하지 못하고, 자기 주장이 부족하여 억압받는 느낌을 받을 수 있습니다.",
        growth: [
            "자신의 의견과 감정 표현하기",
            "자기 주장과 경계선 설정하기",
            "자신의 가치관 확립하기"
        ],
        relationship: [
            "건강한 갈등 해결 방법 배우기",
            "상호 존중하는 관계 형성하기",
            "자신의 필요도 소중히 여기기"
        ],
        goals: [
            "자신의 목표를 우선시하기",
            "자신감과 자존감 향상하기"
        ]
    }
};

// 시작 페이지에서 퀴즈 시작
async function startQuiz() {
    // 먼저 기존 진단 결과가 있는지 확인
    const hasExistingResult = await checkExistingDiagnosisResult();
    
    if (hasExistingResult) {
        // 기존 결과가 있으면 결과 페이지 표시
        showExistingResult();
        return;
    }
    
    // 기존 결과가 없으면 퀴즈 시작
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('answer-guideline').style.display = 'block';
    
    // 저장된 답변 복원
    loadAnswersFromLocalStorage();
    
    // 기존 답변 확인하여 답변하지 않은 첫 번째 문항부터 시작
    const firstUnansweredQuestion = findFirstUnansweredQuestion();
    if (firstUnansweredQuestion !== -1) {
        currentQuestion = firstUnansweredQuestion;
        console.log(`🔄 중단한 질문부터 계속: ${currentQuestion + 1}번`);
    } else {
        currentQuestion = 0; // 모든 문항에 답변한 경우 처음부터
        console.log('🆕 새로운 진단 시작: 1번부터');
    }
    
    displayQuestion();
}

// 답변하지 않은 첫 번째 문항 찾기
function findFirstUnansweredQuestion() {
    for (let i = 0; i < questions.length; i++) {
        const hasAnswer = answers.some(answer => answer.question === i);
        if (!hasAnswer) {
            return i;
        }
    }
    return -1; // 모든 문항에 답변함
}

// 기존 진단 결과가 있는지 확인
async function checkExistingDiagnosisResult() {
    try {
        const currentUser = authManager.getCurrentUser();
        if (!currentUser || !currentUser.email) {
            return false;
        }
        
        // Supabase에서 기존 진단 결과 조회
        const { data, error } = await authManager.supabaseClient
            .from('diagnosis_results')
            .select('*')
            .eq('email', currentUser.email)
            .order('created_at', { ascending: false })
            .limit(1);
        
        if (error) {
            console.error('기존 결과 조회 오류:', error);
            return false;
        }
        
        if (data && data.length > 0) {
            // 기존 결과를 전역 변수에 저장
            window.existingDiagnosisResult = data[0];
            return true;
        }
        
        return false;
    } catch (error) {
        console.error('기존 결과 확인 중 오류:', error);
        return false;
    }
}

// 기존 진단 결과 표시
function showExistingResult() {
    const existingResult = window.existingDiagnosisResult;
    if (!existingResult) {
        console.error('기존 결과가 없습니다.');
        return;
    }
    
    // 퀴즈 컨테이너 숨기기
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('answer-guideline').style.display = 'none';
    
    // 결과 컨테이너 표시
    resultContainer.style.display = 'block';
    
    // 기존 결과 데이터로 차트 생성
    const energyTypes = existingResult.energy_types;
    const labels = Object.keys(energyTypes);
    const data = Object.values(energyTypes);
    
    resultContainer.innerHTML = `
        <h2>기존 진단 결과</h2>
        <p style="font-size: 21px;">가장 많이 사용하는 에너지는 ${existingResult.max_type}이고, 가장 사용하지 않는 에너지는 ${existingResult.min_type}입니다.</p>
        <div style="height: 300px;">
            <canvas id="resultChart"></canvas>
        </div>
        <div id="advice">
            <h3>이전 분석 결과</h3>
            <div class="advice-content">
                <p>${formatAdviceText(existingResult.gpt_advice)}</p>
            </div>
        </div>
        <div style="margin-top: 20px; text-align: center;">
            <button onclick="downloadPDF()" class="btn-primary">PDF로 다운 받기</button>
        </div>
        <div style="margin-top: 40px; text-align: center; padding: 20px; border-top: 2px solid #e2e8f0;">
            <p style="font-size: 16px; color: #718096; margin: 0;">
                - 심리교육 전문 기관, (주)애스커스 -
            </p>
        </div>
    `;
    
    // 차트 생성
    const ctx = document.getElementById('resultChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
                pointBackgroundColor: 'rgb(75, 192, 192)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgb(75, 192, 192)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            aspectRatio: 1,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: Math.max(...data) + 5,
                    ticks: {
                        font: {
                            size: 14,
                            family: "'Pretendard', sans-serif"
                        }
                    }
                },
                x: {
                    ticks: {
                        font: {
                            size: 14,
                            family: "'Pretendard', sans-serif"
                        }
                    }
                }
            },
            elements: {
                line: {
                    borderWidth: 3
                },
                point: {
                    radius: 6,
                    hitRadius: 10,
                    hoverRadius: 8
                }
            }
        }
    });
}

// PDF 다운로드 함수
async function downloadPDF() {
    try {
        // PDF 생성 시 버튼을 임시로 숨기기
        const downloadBtn = document.querySelector('button[onclick="downloadPDF()"]');
        const originalDisplay = downloadBtn.style.display;
        downloadBtn.style.display = 'none';
        
        // 결과 컨테이너를 캡처
        const resultElement = document.getElementById('result-container');
        
        // html2canvas로 결과 페이지를 이미지로 변환
        const canvas = await html2canvas(resultElement, {
            scale: 2, // 고해상도
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff'
        });
        
        // jsPDF 인스턴스 생성
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        // PDF 크기 계산
        const imgWidth = 210; // A4 너비 (mm)
        const pageHeight = 295; // A4 높이 (mm)
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;
        
        // 첫 페이지 추가
        pdf.addImage(canvas, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        // 여러 페이지가 필요한 경우 추가
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(canvas, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        // 파일명 생성 (현재 날짜 + 시간)
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
        const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '');
        const filename = `TA_진단결과_${dateStr}_${timeStr}.pdf`;
        
        // PDF 다운로드
        pdf.save(filename);
        
        // 성공 메시지
        showDownloadMessage('PDF가 성공적으로 다운로드되었습니다!', 'success');
        
    } catch (error) {
        console.error('PDF 생성 오류:', error);
        showDownloadMessage('PDF 생성 중 오류가 발생했습니다.', 'error');
    } finally {
        // 버튼을 다시 표시
        const downloadBtn = document.querySelector('button[onclick="downloadPDF()"]');
        downloadBtn.style.display = originalDisplay;
    }
}

// 다운로드 메시지 표시
function showDownloadMessage(message, type) {
    // 기존 메시지가 있으면 제거
    const existingMessage = document.querySelector('.download-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // 새 메시지 생성
    const messageDiv = document.createElement('div');
    messageDiv.className = `download-message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        ${type === 'success' ? 'background-color: #4CAF50;' : 'background-color: #f44336;'}
    `;
    
    document.body.appendChild(messageDiv);
    
    // 3초 후 자동 제거
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 3000);
}

function displayQuestion() {
    if (currentQuestion < questions.length) {
        const question = questions[currentQuestion];
        const previousAnswer = answers.find(a => a.question === currentQuestion);
        
        questionContainer.innerHTML = `
            <div class="question-header">
                <div class="question-title">
                    <h2>질문 ${currentQuestion + 1}</h2>
                    <p>${question.text}</p>
                </div>
                <div class="question-logo">
                    <img src="assets/images/logo.png" alt="로고" class="logo">
                </div>
            </div>
            <button id="answer-3" onclick="answerQuestion(3)" class="answer-btn">항상 그렇다</button>
            <button id="answer-2" onclick="answerQuestion(2)" class="answer-btn">자주 그렇다</button>
            <button id="answer-1" onclick="answerQuestion(1)" class="answer-btn">가끔 그렇다</button>
            <button id="answer-0" onclick="answerQuestion(0)" class="answer-btn">전혀 그렇지 않다</button>
        `;
        
        // 기존 답변이 있으면 표시
        if (previousAnswer) {
            highlightPreviousAnswer(previousAnswer.score);
        }
        
        // 진행 상황 업데이트
        updateProgress();
        
        // 진행 상황 메시지 표시
        showProgressMessage();
        
        // 이전 버튼 표시/숨김 처리
        const prevButton = document.getElementById('prev-button');
        if (currentQuestion > 0) {
            prevButton.style.display = 'inline-block';
        } else {
            prevButton.style.display = 'none';
        }
        
        // 임시 저장된 답변 복원
        restoreTemporaryAnswers();
    } else {
        calculateResult();
    }
}

// 기존 답변을 다른 색으로 표시
function highlightPreviousAnswer(score) {
    // 모든 답변 버튼의 스타일 초기화
    for (let i = 0; i <= 3; i++) {
        const btn = document.getElementById(`answer-${i}`);
        if (btn) {
            btn.classList.remove('previous-answer');
        }
    }
    
    // 이전에 선택한 답변을 다른 색으로 표시
    const previousBtn = document.getElementById(`answer-${score}`);
    if (previousBtn) {
        previousBtn.classList.add('previous-answer');
    }
}

// 임시 저장 기능
function saveTemporaryAnswer(questionIndex, score) {
    const tempAnswers = JSON.parse(localStorage.getItem('ta_temp_answers') || '{}');
    tempAnswers[questionIndex] = score;
    localStorage.setItem('ta_temp_answers', JSON.stringify(tempAnswers));
}

// 임시 저장된 답변 복원
function restoreTemporaryAnswers() {
    const tempAnswers = JSON.parse(localStorage.getItem('ta_temp_answers') || '{}');
    if (tempAnswers[currentQuestion] !== undefined) {
        // 임시 저장된 답변이 있으면 표시
        highlightPreviousAnswer(tempAnswers[currentQuestion]);
    }
}

// 임시 저장된 답변 삭제
function clearTemporaryAnswers() {
    localStorage.removeItem('ta_temp_answers');
}

// 답변을 로컬 스토리지에 영구 저장
function saveAnswersToLocalStorage() {
    const currentUser = authManager.getCurrentUser();
    if (currentUser && currentUser.email) {
        const key = `ta_answers_${currentUser.email}`;
        localStorage.setItem(key, JSON.stringify(answers));
    }
}

// 로컬 스토리지에서 답변 복원
function loadAnswersFromLocalStorage() {
    const currentUser = authManager.getCurrentUser();
    if (currentUser && currentUser.email) {
        const key = `ta_answers_${currentUser.email}`;
        const savedAnswers = localStorage.getItem(key);
        if (savedAnswers) {
            answers = JSON.parse(savedAnswers);
        }
    }
}

function answerQuestion(score) {
    // 답변을 임시 저장
    saveTemporaryAnswer(currentQuestion, score);
    
    // 기존 답변이 있으면 업데이트, 없으면 새로 추가
    const existingAnswerIndex = answers.findIndex(a => a.question === currentQuestion);
    if (existingAnswerIndex !== -1) {
        answers[existingAnswerIndex].score = score;
    } else {
        answers.push({ question: currentQuestion, score: score });
    }
    
    // 답변을 로컬 스토리지에 영구 저장
    saveAnswersToLocalStorage();
    
    currentQuestion++;
    if (currentQuestion < questions.length) {
        displayQuestion();
    } else {
        // 모든 질문 완료 시 임시 저장 삭제
        clearTemporaryAnswers();
        calculateResult();
    }
}

async function getGPTAdvice(maxType, minType) {
    const API_KEY = config.openai.apiKey;
    const API_URL = config.openai.apiUrl;

    const prompt = `당신은 심리 상담가이자 조직 개발 전문가입니다. 교류분석(TA) 진단 결과를 바탕으로 공무원 조직의 리더들을 위한 상세하고 실용적인 조언을 해주세요. 
    이모지를 활용하고 중요한 문장과 키워드는 컬러를 사용해서 가독성을 높여주세요.
    각 섹션을 충분히 상세하게 작성하여 결과지가 2배 정도의 분량이 되도록 해주세요.

    다음은 각 에너지 유형에 대한 설명입니다: 

    CP (Critical Parent): 비판적이고 엄격한 부모의 역할
    NP (Nurturing Parent): 양육적이고 지지적인 부모의 역할
    A (Adult): 객관적이고 이성적인 성인의 역할
    FC (Free Child): 자유롭고 창의적인 어린이의 역할
    AC (Adapted Child): 순응적이고 적응적인 어린이의 역할

    가장 높은 에너지 유형은 ${maxType}이고, 가장 낮은 에너지 유형은 ${minType}입니다. 
    다음 형식으로 응답해주세요:
    
    1. 가장 많이 사용하는 에너지 유형 (${maxType}) 상세 분석:
    - 기본 특성과 장점
    - 공무원 조직에서의 활용 방안
    - 과도한 사용 시 주의사항
    - 구체적인 사례와 예시
    
    2. 가장 사용하지 않는 에너지라서 발생하는 이슈 (${minType}) 심층 분석:
    - 부족한 에너지의 의미와 영향
    - 조직 생활에서의 한계점
    - 개인적 성장의 장애 요인
    - 구체적인 문제 상황과 해결 방안
    
    3. 개인의 성장을 위한 상세한 조언:
    - 단기적 개선 목표 (3개월)
    - 중기적 발전 계획 (6개월)
    - 장기적 성장 비전 (1년)
    - 구체적인 실천 방법과 단계별 접근법
    - 성과 측정 방법과 피드백 체계
    
    4. 대인 관계 개선을 위한 실용적 조언:
    - 상사와의 관계 개선 전략
    - 부하직원과의 소통 방법
    - 동료와의 협력 관계 구축
    - 갈등 상황에서의 대처법
    - 네트워킹과 인맥 관리 방법
    
    5. 리더십 개발을 위한 전문적 조언:
    - 리더십 스타일 진단과 개발 방향
    - 팀 빌딩과 조직 문화 조성
    - 의사결정과 문제해결 능력 향상
    - 변화 관리와 혁신 추진
    - 지속적 학습과 자기계발
    
    6. 목표 설정과 성취를 위한 체계적 접근:
    - SMART 목표 설정 방법론
    - 우선순위 설정과 시간 관리
    - 장애요인 분석과 대응 전략
    - 동기부여와 지속성 확보
    - 성과 평가와 보상 체계
    
    7. 공무원 조직 특성을 고려한 맞춤형 조언:
    - 공직 윤리와 가치관 정립
    - 정책 수립과 집행 능력 향상
    - 시민 서비스 품질 개선
    - 조직 효율성과 혁신성 증대
    - 공무원으로서의 정체성과 자부심
    
    8. 일과 삶의 균형을 위한 조언:
    - 스트레스 관리와 심리적 안녕
    - 가족과의 관계 개선
    - 개인적 취미와 여가 활동
    - 건강 관리와 체력 증진
    - 지속 가능한 성장을 위한 마인드셋
    
    각 섹션을 명확히 구분하고, 구체적이고 실행 가능한 조언을 제공해주세요. 
    공무원 조직의 특성과 현실을 반영하여 실용적인 내용으로 작성해주세요.
    별표(*) 사용을 피하고, 각 조언마다 구체적인 실행 방법과 예시를 포함해주세요.`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 4000
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API 응답 오류:', response.status, errorText);
            throw new Error(`API 요청 실패: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            return data.choices[0].message.content;
        } else {
            console.error('API 응답 구조 오류:', data);
            throw new Error('API 응답 구조가 올바르지 않습니다.');
        }
    } catch (error) {
        console.error('Gemini API 오류:', error);
        
        // API 오류 시 기본 조언 제공
        return getDefaultAdvice(maxType, minType);
    }
}

// 기본 조언 생성 함수
function getDefaultAdvice(maxType, minType) {
    const maxAdvice = defaultAdvice[maxType];
    const minAdvice = defaultAdvice[minType];
    
    return `1. 가장 많이 사용하는 에너지 유형 (${maxType}) 설명:
${maxAdvice.description}

2. 가장 사용하지 않는 에너지라서 발생하는 이슈 (${minType}) 설명:
${minAdvice.issues}

3. 개인의 성장을 위한 조언:
• ${maxAdvice.growth[0]}
• ${maxAdvice.growth[1]}
• ${maxAdvice.growth[2]}

4. 대인 관계 개선을 위한 조언:
• ${maxAdvice.relationship[0]}
• ${maxAdvice.relationship[1]}
• ${maxAdvice.relationship[2]}

5. 리더십 개발을 위한 조언:
• 자신의 강점을 활용한 리더십 스타일 개발하기
• 팀원들의 성장을 돕는 멘토링 능력 향상하기
• 효과적인 의사소통과 갈등 해결 능력 기르기

6. 목표 설정과 성취:
• ${maxAdvice.goals[0]}
• ${maxAdvice.goals[1]}`;
}

// 텍스트 포맷팅 함수 추가
function formatAdviceText(text) {
    return text
        .replace(/\n\n/g, '</p><p>')  // 이중 줄바꿈을 새로운 단락으로
        .replace(/\n/g, '<br>')       // 단일 줄바꿈을 <br>로
        .replace(/\*\*/g, '')         // 별표 제거
        .replace(/\(|\)/g, '')        // 괄호 제거
        .replace(/1\./g, '<strong>1.</strong>')  // 번호 강조
        .replace(/2\./g, '<strong>2.</strong>')
        .replace(/3\./g, '<strong>3.</strong>')
        .replace(/4\./g, '<strong>4.</strong>')
        .replace(/5\./g, '<strong>5.</strong>')
        .replace(/6\./g, '<strong>6.</strong>')
        .replace(/- /g, '• ');        // 하이픈을 불릿으로
}

async function calculateResult() {
    // 현재 인증된 사용자 정보 가져오기
    const currentUser = authManager.getCurrentUser();
    if (!currentUser || !currentUser.email) {
        console.error('❌ 인증된 사용자 정보가 없습니다.');
        return;
    }
    
    const energyTypes = { CP: 0, NP: 0, A: 0, FC: 0, AC: 0 };
    
    answers.forEach((answer, index) => {
        energyTypes[questions[index].type] += answer.score;
    });

    const labels = Object.keys(energyTypes);
    const data = Object.values(energyTypes);

    const maxType = labels[data.indexOf(Math.max(...data))];
    const minType = labels[data.indexOf(Math.min(...data))];

    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('answer-guideline').style.display = 'none';
    resultContainer.style.display = 'block';
    resultContainer.innerHTML = `
        <div class="result-header">
            <div class="result-title">
                <h2>🎯 교류분석(TA) 진단 결과</h2>
                <div class="result-subtitle">Transactional Analysis Diagnosis Report</div>
            </div>
            <div class="result-summary">
                <div class="summary-card primary">
                    <div class="summary-icon">⭐</div>
                    <div class="summary-content">
                        <div class="summary-label">주요 에너지 유형</div>
                        <div class="summary-value">${maxType}</div>
                    </div>
                </div>
                <div class="summary-card secondary">
                    <div class="summary-icon">💡</div>
                    <div class="summary-content">
                        <div class="summary-label">개선 필요 유형</div>
                        <div class="summary-value">${minType}</div>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="result-chart-section">
            <h3>📊 에너지 유형 분포</h3>
            <div class="chart-container">
                <canvas id="resultChart"></canvas>
            </div>
            <div class="chart-legend">
                <div class="legend-item">
                    <span class="legend-color cp"></span>
                    <span>CP: 비판적 부모</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color np"></span>
                    <span>NP: 양육적 부모</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color a"></span>
                    <span>A: 성인</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color fc"></span>
                    <span>FC: 자유로운 어린이</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color ac"></span>
                    <span>AC: 순응적 어린이</span>
                </div>
            </div>
        </div>
        
        <div id="advice">
            <div class="loading">
                <div class="loading-spinner"></div>
                <div class="loading-text">분석 중입니다. 잠시만 기다려주세요...</div>
            </div>
        </div>
        
        <div class="result-footer">
            <div class="footer-content">
                <div class="footer-info">
                    <p>진단 일시: ${new Date().toLocaleDateString('ko-KR', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</p>
                    <p>진단 문항: ${questions.length}개</p>
                </div>
            </div>
        </div>

              <!-- PDF 다운로드 버튼 추가 -->
        <div style="margin-top: 30px; text-align: center;">
            <button onclick="downloadPDF()" class="btn-primary">PDF로 다운 받기</button>
        </div>
        
        <!-- 회사 정보 추가 -->
        <div style="margin-top: 40px; text-align: center; padding: 20px; border-top: 2px solid #e2e8f0;">
            <p style="font-size: 16px; color: #718096; margin: 0;">
                - 심리교육 전문 기관, (주)애스커스 -
            </p>
        </div>
    `;

    const ctx = document.getElementById('resultChart').getContext('2d');
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1,
                pointBackgroundColor: 'rgb(75, 192, 192)',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: 'rgb(75, 192, 192)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            aspectRatio: 1,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: Math.max(...data) + 5,
                    ticks: {
                        font: {
                            size: 14,
                            family: "'Pretendard', sans-serif"
                        }
                    }
                },
                x: {
                    ticks: {
                        font: {
                            size: 14,
                            family: "'Pretendard', sans-serif"
                        }
                    }
                }
            },
            elements: {
                line: {
                    borderWidth: 3
                },
                point: {
                    radius: 6,
                    hitRadius: 10,
                    hoverRadius: 8
                }
            }
        }
    });

    try {
        const advice = await getGPTAdvice(maxType, minType);
        const formattedAdvice = formatAdviceText(advice);
        document.getElementById('advice').innerHTML = `
            <h3>추가 분석 결과</h3>
            <div class="advice-content">
                <p>${formattedAdvice}</p>
            </div>
        `;
        
        // 진단 결과를 Supabase에 저장
        await saveDiagnosisResultToSupabase(energyTypes, maxType, minType, advice);
        
    } catch (error) {
        console.error('조언 생성 오류:', error);
        document.getElementById('advice').innerHTML = `
            <h3>추가 분석 결과</h3>
            <div class="advice-content">
                <p>분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.</p>
            </div>
        `;
        
        // 오류가 발생해도 기본 결과는 저장 시도
        try {
            await saveDiagnosisResultToSupabase(energyTypes, maxType, minType, getDefaultAdvice(maxType, minType));
        } catch (saveError) {
            console.error('결과 저장 오류:', saveError);
        }
    }
}

// 진행 상황 업데이트 함수
function updateProgress() {
    const progressFill = document.getElementById('progress-fill');
    const currentQuestionSpan = document.getElementById('current-question');
    const totalQuestionsSpan = document.getElementById('total-questions');
    
    const progress = ((currentQuestion + 1) / questions.length) * 100;
    progressFill.style.width = progress + '%';
    
    currentQuestionSpan.textContent = currentQuestion + 1;
    totalQuestionsSpan.textContent = questions.length;
}

// 진행 상황 메시지 표시 함수
function showProgressMessage() {
    const answeredCount = answers.length;
    const totalQuestions = questions.length;
    
    if (answeredCount > 0) {
        console.log(`📊 진행 상황: ${answeredCount}/${totalQuestions} 문항 완료 (${Math.round((answeredCount/totalQuestions)*100)}%)`);
        
        // 진행 상황을 화면에 표시 (선택사항)
        const progressMessage = document.querySelector('.progress-message');
        if (progressMessage) {
            progressMessage.textContent = `진행률: ${Math.round((answeredCount/totalQuestions)*100)}% (${answeredCount}/${totalQuestions} 문항 완료)`;
        }
    }
}

// 이전 질문으로 돌아가는 함수
function previousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        displayQuestion();
    }
}

// 인증 코드 검증 함수
async function verifyAuthCode() {
    const email = document.getElementById('email').value.trim();
    const authCode = document.getElementById('auth-code').value.trim().toUpperCase();
    const verifyButton = document.getElementById('verify-button');
    const authMessage = document.getElementById('auth-message');
    
    // 입력 검증
    if (!email || !authCode) {
        showAuthMessage('메일 주소와 인증 코드를 모두 입력해주세요.', 'error');
        return;
    }
    
    if (authCode.length !== 6) {
        showAuthMessage('인증 코드는 6자리여야 합니다.', 'error');
        return;
    }
    
    // 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showAuthMessage('올바른 이메일 주소를 입력해주세요.', 'error');
        return;
    }
    
    // 로딩 상태 설정
    verifyButton.classList.add('loading');
    verifyButton.disabled = true;
    
    try {
        // Supabase 인증 코드 검증
        const result = await authManager.verifyAuthCode(email, authCode);
        
        if (result.success) {
            showAuthMessage('인증이 완료되었습니다! 잠시 후 진단이 시작됩니다.', 'success');
            
            // 1초 후 새로운 페이지에서 진단 시작
            setTimeout(() => {
                // 인증 페이지 숨기기
                document.getElementById('auth-container').style.display = 'none';
                
                // 퀴즈 컨테이너 표시
                document.getElementById('quiz-container').style.display = 'block';
                
                // 진단 시작
                startQuiz();
            }, 1000);
            
        } else {
            // 실패 시 시도 횟수 증가
            await authManager.incrementAttempts(email, authCode);
            showAuthMessage('인증 코드가 올바르지 않습니다. 다시 확인해주세요.', 'error');
        }
        
    } catch (error) {
        console.error('인증 오류:', error);
        showAuthMessage('인증 중 오류가 발생했습니다. 다시 시도해주세요.', 'error');
    } finally {
        // 로딩 상태 해제
        verifyButton.classList.remove('loading');
        verifyButton.disabled = false;
    }
}

// 인증 메시지 표시
function showAuthMessage(message, type) {
    const authMessage = document.getElementById('auth-message');
    authMessage.textContent = message;
    authMessage.className = `auth-message ${type}`;
    authMessage.style.display = 'block';
    
    // 5초 후 메시지 숨기기
    setTimeout(() => {
        authMessage.style.display = 'none';
    }, 5000);
}

// 페이지 로드 시 인증 페이지 표시
document.addEventListener('DOMContentLoaded', function() {
    // 디버깅: authManager 상태 확인
    console.log('DOMContentLoaded 실행됨');
    console.log('authManager 존재 여부:', typeof authManager !== 'undefined');
    console.log('authManager:', authManager);
    
    // 인증 페이지를 기본으로 표시
    document.getElementById('auth-container').style.display = 'block';
    
    // 퀴즈 컨테이너와 결과 컨테이너는 숨김
    document.getElementById('quiz-container').style.display = 'none';
    resultContainer.style.display = 'none';
    
    // Enter 키로 인증 코드 제출
    document.getElementById('auth-code').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            verifyAuthCode();
        }
    });
});

// 진단 결과를 Supabase에 저장하는 함수
async function saveDiagnosisResultToSupabase(energyTypes, maxType, minType, advice) {
    try {
        console.log('🔍 진단 결과 저장 시작:', { email, energyTypes, maxType, minType });
        
        // 현재 인증된 사용자 이메일 가져오기
        const currentUser = authManager.getCurrentUser();
        if (!currentUser || !currentUser.email) {
            console.error('❌ 인증된 사용자 정보가 없습니다.');
            return false;
        }
        
        // 진단 결과 데이터 구성
        const diagnosisData = {
            email: currentUser.email,
            energy_types: energyTypes,
            max_type: maxType,
            min_type: minType,
            gpt_advice: advice,
            created_at: new Date().toISOString()
        };
        
        console.log('📤 Supabase에 저장할 데이터:', diagnosisData);
        
        // Supabase에 저장
        const result = await authManager.saveDiagnosisResult(diagnosisData);
        
        if (result.success) {
            console.log('✅ 진단 결과가 성공적으로 저장되었습니다.');
            return true;
        } else {
            console.error('❌ 진단 결과 저장 실패:', result.message);
            return false;
        }
        
    } catch (error) {
        console.error('❌ 진단 결과 저장 중 오류:', error);
        return false;
    }
}