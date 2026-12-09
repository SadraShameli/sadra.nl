import { StyleSheet } from '@react-pdf/renderer';

const MUTED = '#6b6b6b';
const RULE = '#bfbfbf';
const PAGE_FONT_SIZE = 10;
const BODY_LINE_HEIGHT = 0.85;
const PARAGRAPH_GAP = PAGE_FONT_SIZE * BODY_LINE_HEIGHT;
const RICH_TEXT_LIST_INDENT = { paddingLeft: 12, rowGap: 2 };

export const styles = StyleSheet.create({
    bullet: {
        marginRight: 4,
    },
    contactRow: {
        color: MUTED,
        columnGap: 10,
        flexDirection: 'row',
        flexWrap: 'wrap',
        fontSize: 8.5,
        rowGap: 3,
    },
    detailLabel: {
        flexShrink: 0,
    },
    detailRule: {
        backgroundColor: RULE,
        flexGrow: 1,
        height: 1,
        marginHorizontal: 6,
        marginTop: 5,
    },
    detailValue: {
        flexShrink: 0,
        fontWeight: 600,
    },
    entry: {
        marginBottom: 3,
    },
    entryClients: {
        fontSize: 8.5,
        marginTop: 4,
    },
    entryMeta: {
        columnGap: 12,
        flexDirection: 'row',
        fontSize: 8.5,
        fontWeight: 600,
        justifyContent: 'space-between',
        marginTop: 2,
    },
    entryPeriod: {
        flexShrink: 0,
        textAlign: 'right',
    },
    entryRole: {
        flex: 1,
    },
    entrySummary: {
        marginTop: 4,
        rowGap: PARAGRAPH_GAP,
    },
    entryTitle: {
        fontSize: 12.5,
        fontWeight: 700,
        lineHeight: 0.85,
        marginBottom: 4,
    },
    gradientBg: {
        height: '297mm',
        left: 0,
        position: 'absolute',
        top: 0,
        width: '100%',
    },
    header: {
        marginBottom: 12,
    },
    headerContent: {
        flex: 1,
    },
    headerMain: {
        alignItems: 'flex-start',
        flexDirection: 'row',
    },
    headline: {
        fontSize: 11,
        fontWeight: 600,
        marginBottom: 6,
    },
    highlightItem: {
        flexDirection: 'row',
        lineHeight: 0.75,
        marginBottom: 2,
        textAlign: 'left',
    },
    highlightsList: {
        marginTop: 4,
        paddingLeft: 12,
    },
    highlightText: {
        flex: 1,
    },
    hobby: {
        fontWeight: 600,
        marginBottom: 4,
    },
    languageList: {
        columnGap: 18,
        flexDirection: 'row',
        flexWrap: 'wrap',
        rowGap: 4,
    },
    linkText: {
        borderBottomColor: RULE,
        borderBottomStyle: 'dashed',
        borderBottomWidth: 1,
        color: '#000',
        fontWeight: 600,
        textDecoration: 'none',
    },
    name: {
        color: '#000',
        fontSize: 22,
        fontWeight: 700,
        marginBottom: 6,
    },
    page: {
        backgroundColor: '#ffffff',
        color: '#000000',
        fontFamily: 'Geist',
        fontSize: PAGE_FONT_SIZE,
        paddingHorizontal: 36,
        paddingVertical: 32,
    },
    profileImage: {
        borderRadius: 42,
        flexShrink: 0,
        height: 84,
        marginLeft: 18,
        marginTop: 7,
        objectFit: 'cover',
        width: 84,
    },
    richTextBold: {
        fontWeight: 700,
    },
    richTextCompactList: RICH_TEXT_LIST_INDENT,
    richTextItalic: {
        fontStyle: 'italic',
    },
    richTextList: {
        ...RICH_TEXT_LIST_INDENT,
        marginBottom: PARAGRAPH_GAP,
    },
    richTextListItem: {
        flexDirection: 'row',
    },
    richTextListItemBody: {
        flex: 1,
    },
    richTextListMarker: {
        marginRight: 4,
    },
    richTextParagraph: {
        lineHeight: BODY_LINE_HEIGHT,
        marginBottom: PARAGRAPH_GAP,
        textAlign: 'left',
    },
    richTextTightParagraph: {
        lineHeight: BODY_LINE_HEIGHT,
        textAlign: 'left',
    },
    section: {
        marginBottom: 5,
    },
    sectionLabel: {
        color: MUTED,
        fontSize: 8,
        fontWeight: 600,
        marginBottom: 6,
        textTransform: 'uppercase',
    },
    sectionStart: {
        marginTop: 12,
    },
    skill: {
        fontWeight: 600,
    },
    skillDescription: {
        flex: 1,
    },
    skillLabel: {
        flexShrink: 0,
        fontWeight: 600,
        width: 128,
    },
    skillLine: {
        flexDirection: 'row',
    },
    skillList: {
        rowGap: 4,
    },
    skillsLabel: {
        flexShrink: 0,
        marginRight: 4,
    },
    skillsList: {
        flex: 1,
    },
    skillsRow: {
        flexDirection: 'row',
        fontSize: 8.5,
        fontWeight: 600,
        marginTop: 6,
    },
    summary: {
        marginTop: 9,
        rowGap: PARAGRAPH_GAP,
    },
    summaryParagraph: {
        fontWeight: 600,
        lineHeight: 0.75,
        textAlign: 'left',
    },
    twoColGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -6,
    },
    twoColItem: {
        flexDirection: 'row',
        marginBottom: 4,
        paddingHorizontal: 6,
        width: '50%',
    },
});
