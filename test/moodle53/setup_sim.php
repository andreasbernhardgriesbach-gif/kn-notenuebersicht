<?php
// Baut im Test-Moodle 5.3 die beiden Simulationskurse nach Drehbuch 15.12.2026 auf (GriA).
// Alle Personen erfunden. Aufruf: php setup_sim.php /pfad/zur/Fragen.xml, danach php setup_sim2.php
define('CLI_SCRIPT', true);
require(getenv('MOODLE_DIR') . '/config.php'); // MOODLE_DIR = Pfad zur Moodle-Installation
require_once($CFG->libdir . '/testing/generator/lib.php');
require_once($CFG->libdir . '/gradelib.php');
require_once($CFG->libdir . '/grade/grade_category.php');
require_once($CFG->libdir . '/grade/grade_item.php');
require_once($CFG->dirroot . '/question/format/xml/format.php');
require_once($CFG->dirroot . '/question/editlib.php');
require_once($CFG->dirroot . '/mod/quiz/locallib.php');

$xmlfile = $argv[1];
\core\session\manager::set_user(get_admin());
$gen = testing_util::get_data_generator();
$quizgen = $gen->get_plugin_generator('mod_quiz');

// Personen
$people = [
    'L1' => ['Lea', 'Beispiel'], 'L2' => ['Tim', 'Muster'], 'L3' => ['Mia', 'Probst'],
    'L4' => ['Jan', 'Versuch'], 'L5' => ['Noah', 'Fiktiv'],
];
$users = [];
foreach ($people as $k => [$fn, $ln]) {
    $users[$k] = $gen->create_user(['username' => strtolower($k), 'firstname' => $fn, 'lastname' => $ln,
        'email' => strtolower("$fn.$ln@example.ch"), 'password' => 'Sim-Lernende-1!']);
}
$teacher = $gen->create_user(['username' => 'lp', 'firstname' => 'Andrea', 'lastname' => 'Lehrperson',
    'email' => 'lp@example.ch', 'password' => 'Sim-Lehrperson-1!']);

// Kurse
$uk = $gen->create_course(['fullname' => 'Simulation Notenablauf: Übungskurs (zählt nicht)', 'shortname' => 'SIM-UK', 'numsections' => 3]);
$zb = $gen->create_course(['fullname' => 'Simulation Notenablauf: Zeugnisbuch (zählt nicht)', 'shortname' => 'SIM-ZB', 'numsections' => 3]);
foreach ([$uk, $zb] as $c) {
    $gen->enrol_user($teacher->id, $c->id, 'editingteacher');
    foreach ($users as $u) { $gen->enrol_user($u->id, $c->id, 'student'); }
}

// Fragen aus der XML-Datei in die Fragensammlung des Übungskurses importieren
$qbank = \core_question\local\bank\question_bank_helper::get_default_open_instance_system_type($uk, true);
$qctx = context_module::instance($qbank->id);
$topcat = question_get_default_category($qctx->id, true);
$qformat = new qformat_xml();
$qformat->setCategory($topcat);
$qformat->setContexts([$qctx]);
$qformat->setCourse($uk);
$qformat->setFilename($xmlfile);
$qformat->setRealfilename(basename($xmlfile));
$qformat->setMatchgrades('error');
$qformat->setCatfromfile(true);
$qformat->setContextfromfile(false);
$qformat->setStoponerror(true);
ob_start();
$ok = $qformat->importpreprocess() && $qformat->importprocess() && $qformat->importpostprocess();
$importlog = ob_get_clean();
if (!$ok) { echo $importlog; throw new moodle_exception('Fragenimport fehlgeschlagen'); }
echo "Fragenimport: " . count($qformat->questionids) . " Fragen\n";

// Fragen nach Name holen
$byname = [];
[$insql, $params] = $DB->get_in_or_equal($qformat->questionids);
foreach ($DB->get_records_select('question', "id $insql", $params) as $q) { $byname[$q->name] = $q; }

// Tests anlegen
function make_quiz($gen, $quizgen, $course, $name, $intro, $showdesc, $qnames, $byname) {
    $quiz = $quizgen->create_instance(['course' => $course->id, 'name' => $name, 'intro' => $intro,
        'showdescription' => $showdesc, 'attempts' => 1, 'grademethod' => QUIZ_GRADEHIGHEST,
        'preferredbehaviour' => 'deferredfeedback', 'shuffleanswers' => 1, 'questionsperpage' => 0,
        'sumgrades' => 0, 'grade' => count($qnames), 'section' => 1]);
    foreach ($qnames as $qn) { quiz_add_quiz_question($byname[$qn]->id, $quiz, 0, 1); }
    \mod_quiz\quiz_settings::create($quiz->id)->get_grade_calculator()->recompute_quiz_sumgrades();
    return $quiz;
}
$kn1q = ['KN1-F1 Einheit Druck', 'KN1-F2 bar und Pascal', 'KN1-F3 Wartungseinheit', 'KN1-F4 Einfachwirkender Zylinder'];
$kn2q = ['KN2-F1 Kolbenkraft', 'KN2-F2 Durchmesser verdoppelt', 'KN2-F3 Einfahren', 'KN2-F4 5/2-Wegeventil', 'KN2-F5 Geschwindigkeit'];
$kn1 = make_quiz($gen, $quizgen, $uk, 'KN 1: Pneumatik Grundlagen (Simulation)', '', 0, $kn1q, $byname);
// KN 2 bewusst OHNE «Beschreibung im Kurs zeigen» (prüft die Korrektur aus v1.5)
$kn2 = make_quiz($gen, $quizgen, $uk, 'KN 2: Druck und Kraft (Simulation)', '<p>Für die Note 6 sind 4 Punkte.</p>', 0, $kn2q, $byname);

// Versuche und Zeugnisbuch-Kategorie legt setup_sim2.php an (quiz_attempt-API).
echo "Übungskurs id {$uk->id}, Zeugnisbuch id {$zb->id}\n";
