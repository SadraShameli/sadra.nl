import {
    Defs,
    Document,
    Image,
    LinearGradient,
    Link,
    Page,
    Rect,
    Stop,
    Svg,
    Text,
    View,
} from '@react-pdf/renderer';
import { type ReactNode } from 'react';

import { displayUrl } from '~/lib/displayUrl';
import { type ResumeFormat, ResumePdfKind } from '~/lib/resume';
import {
    type CvDocument,
    type CvEntry,
    type CvLanguage,
    type CvSection,
    CvSectionKind,
} from '~/lib/schemas/resume';
import { isRichTextBlank, type RichTextDocument } from '~/lib/schemas/richText';

import { RichTextPdf, type RichTextPdfLayout } from './RichTextPdf';
import { styles } from './styles';

const ENTRY_SUMMARY_LAYOUT: RichTextPdfLayout = {
    list: styles.richTextCompactList,
    listParagraph: styles.richTextTightParagraph,
    paragraph: styles.richTextTightParagraph,
};

const HEADER_SUMMARY_LAYOUT: RichTextPdfLayout = {
    list: styles.richTextCompactList,
    listParagraph: styles.summaryParagraph,
    paragraph: styles.summaryParagraph,
};

const SECTION_LABEL_MIN_AHEAD = 36;

export interface ResumeDocumentProperties {
    readonly contact: ResumeContact;
    readonly content: ResumePdfContent;
    readonly format: ResumeFormat;
    readonly profilePicture: ResumeProfilePicture;
}

export type ResumePdfContent =
    | {
          readonly body: RichTextDocument;
          readonly kind: ResumePdfKind.CoverLetter;
      }
    | { readonly cv: CvDocument; readonly kind: ResumePdfKind.Cv };

interface ResumeContact {
    readonly email: string;
    readonly links: readonly { title: string; url: string }[];
    readonly location: string;
    readonly name: string;
    readonly phone: string;
}

interface ResumeProfilePicture {
    readonly data: Buffer;
    readonly format: 'jpg';
}

export function ResumeDocument({
    contact,
    content,
    format,
    profilePicture,
}: ResumeDocumentProperties) {
    const documentLabel = format.documentLabel(content.kind);

    return (
        <Document
            author={contact.name}
            language={format.locale}
            subject={documentLabel}
            title={format.documentTitle(contact.name, content.kind)}
        >
            <Page size="A4" style={styles.page} wrap>
                <View fixed style={styles.gradientBg}>
                    <Svg
                        height="100%"
                        preserveAspectRatio="none"
                        viewBox="0 0 100 100"
                        width="100%"
                    >
                        <Defs>
                            <LinearGradient
                                id="bg"
                                x1="0%"
                                x2="100%"
                                y1="0%"
                                y2="0%"
                            >
                                <Stop
                                    offset="0%"
                                    stopColor="#fed7aa"
                                    stopOpacity="0.15"
                                />
                                <Stop
                                    offset="50%"
                                    stopColor="#bfdbfe"
                                    stopOpacity="0.15"
                                />
                                <Stop
                                    offset="100%"
                                    stopColor="#e9d5ff"
                                    stopOpacity="0.15"
                                />
                            </LinearGradient>
                        </Defs>
                        <Rect
                            fill="url(#bg)"
                            height="100"
                            width="100"
                            x="0"
                            y="0"
                        />
                    </Svg>
                </View>
                {content.kind === ResumePdfKind.Cv ? (
                    <CvBody
                        contact={contact}
                        cv={content.cv}
                        format={format}
                        profilePicture={profilePicture}
                    />
                ) : (
                    <>
                        <Header
                            contact={contact}
                            profilePicture={profilePicture}
                        />
                        <Section title={format.coverLetterTitle()}>
                            <RichTextPdf document={content.body} />
                        </Section>
                    </>
                )}
            </Page>
        </Document>
    );
}

function CvBody({
    contact,
    cv,
    format,
    profilePicture,
}: {
    contact: ResumeContact;
    cv: CvDocument;
    format: ResumeFormat;
    profilePicture: ResumeProfilePicture;
}) {
    return (
        <>
            <Header
                contact={contact}
                headline={cv.headline}
                profilePicture={profilePicture}
                summary={cv.summary}
            />
            {cv.sections.map((section) => (
                <CvSectionContent
                    format={format}
                    key={section.id}
                    section={section}
                />
            ))}
        </>
    );
}

function CvSectionContent({
    format,
    section,
}: {
    format: ResumeFormat;
    section: CvSection;
}) {
    switch (section.kind) {
        case CvSectionKind.Entries: {
            return (
                <EntrySections
                    entries={section.entries}
                    format={format}
                    startOnNewPage={section.startOnNewPage}
                    title={section.title}
                />
            );
        }
        case CvSectionKind.Languages: {
            return section.languages.length > 0 ? (
                <Section title={section.title}>
                    <View style={styles.languageList}>
                        {section.languages.map((language, index) => (
                            <LanguageBlock
                                format={format}
                                key={`${language.code}-${String(index)}`}
                                language={language}
                            />
                        ))}
                    </View>
                </Section>
            ) : null;
        }
        case CvSectionKind.Skills: {
            return section.groups.length > 0 ? (
                <Section title={section.title}>
                    <View style={styles.skillList}>
                        {section.groups.map(({ items, label }, index) => (
                            <View
                                key={`${label}-${String(index)}`}
                                style={styles.skillLine}
                                wrap={false}
                            >
                                <Text style={styles.skillLabel}>{label}</Text>
                                <Text style={styles.skillDescription}>
                                    {format.list(items)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </Section>
            ) : null;
        }
    }
}

function Entry({
    entry,
    format,
    sectionTitle,
    startOnNewPage,
}: {
    entry: CvEntry;
    format: ResumeFormat;
    sectionTitle?: string;
    startOnNewPage: boolean;
}) {
    const depth = entry.depth ?? 0;
    const [leadHighlight, ...otherHighlights] = entry.highlights;
    return (
        <View
            break={startOnNewPage}
            style={[
                sectionTitle === undefined ? {} : styles.sectionStart,
                { paddingLeft: depth * 12, paddingTop: depth === 0 ? 0 : 1.5 },
            ]}
        >
            <View wrap={false}>
                {sectionTitle !== undefined && (
                    <SectionLabel title={sectionTitle} />
                )}
                <Text
                    style={[
                        styles.entryTitle,
                        {
                            fontSize: 12.5 - depth * 1.25,
                            fontWeight: depth === 0 ? 700 : 600,
                        },
                    ]}
                >
                    {entry.title}
                </Text>
                <EntryMeta entry={entry} format={format} />
                {!isRichTextBlank(entry.summary) && (
                    <RichTextPdf
                        document={entry.summary}
                        layout={ENTRY_SUMMARY_LAYOUT}
                        style={styles.entrySummary}
                    />
                )}
                {leadHighlight !== undefined && (
                    <View
                        style={[styles.highlightsList, styles.highlightsLead]}
                    >
                        <Highlight text={leadHighlight.text} />
                    </View>
                )}
            </View>
            {otherHighlights.length > 0 && (
                <View style={styles.highlightsList}>
                    {otherHighlights.map((highlight, index) => (
                        <Highlight key={index} text={highlight.text} />
                    ))}
                </View>
            )}
            {entry.clients.length > 0 && (
                <Text style={styles.entryClients}>
                    <Text style={styles.skill}>{format.clientsLabel()}</Text>{' '}
                    {format.linkList(
                        entry.clients.map((client, index) => (
                            <Link
                                href={client.url}
                                key={`${client.url}-${String(index)}`}
                                style={styles.linkText}
                            >
                                {client.title}
                            </Link>
                        )),
                    )}
                </Text>
            )}
            {entry.skills.length > 0 && (
                <View style={styles.skillsRow} wrap={false}>
                    <Text style={styles.skillsLabel}>
                        {format.skillsLabel()}
                    </Text>
                    <Text style={styles.skillsList}>
                        {format.list(entry.skills)}
                    </Text>
                </View>
            )}
        </View>
    );
}

function EntryMeta({
    entry,
    format,
}: {
    entry: CvEntry;
    format: ResumeFormat;
}) {
    const hasRole = entry.role !== '';
    const hasUrl = entry.url !== '';
    const hasPeriod = entry.period !== null;
    const hasLocation = entry.location !== '';
    if (!hasRole && !hasUrl && !hasPeriod && !hasLocation) return null;
    return (
        <View style={styles.entryMeta} wrap={false}>
            <Text style={styles.entryRole}>
                {entry.role}
                {hasRole && hasUrl && ' · '}
                {hasUrl && (
                    <Link href={entry.url} style={styles.linkText}>
                        {entry.url}
                    </Link>
                )}
            </Text>
            <Text style={styles.entryPeriod}>
                {entry.period !== null && format.period(entry.period)}
                {hasPeriod && hasLocation && ' · '}
                {hasLocation && (
                    <LocationLink
                        title={entry.location}
                        url={entry.locationUrl}
                    />
                )}
            </Text>
        </View>
    );
}

function EntrySections({
    entries,
    format,
    startOnNewPage = false,
    title,
}: {
    entries: readonly CvEntry[];
    format: ResumeFormat;
    startOnNewPage?: boolean;
    title: string;
}) {
    return entries.map((entry, index) => (
        <Entry
            entry={entry}
            format={format}
            key={`${entry.title}-${String(index)}`}
            sectionTitle={index === 0 ? title : undefined}
            startOnNewPage={index === 0 && startOnNewPage}
        />
    ));
}

function Header({
    contact,
    headline = '',
    profilePicture,
    summary,
}: {
    contact: ResumeContact;
    headline?: string;
    profilePicture: ResumeProfilePicture;
    summary?: RichTextDocument;
}) {
    return (
        <View style={styles.header} wrap={false}>
            <View style={styles.headerMain}>
                <View style={styles.headerContent}>
                    <Text style={styles.name}>{contact.name}</Text>
                    {headline !== '' && (
                        <Text style={styles.headline}>{headline}</Text>
                    )}
                    <View style={styles.contactRow}>
                        <Text>{contact.location}</Text>
                        <Text>{contact.phone}</Text>
                        <Link
                            href={`mailto:${contact.email}`}
                            style={styles.linkText}
                        >
                            {contact.email}
                        </Link>
                        {contact.links.map((link) => (
                            <Link
                                href={link.url}
                                key={link.url}
                                style={styles.linkText}
                            >
                                {displayUrl(link.url)}
                            </Link>
                        ))}
                    </View>
                    {summary !== undefined && !isRichTextBlank(summary) && (
                        <RichTextPdf
                            document={summary}
                            layout={HEADER_SUMMARY_LAYOUT}
                            style={styles.summary}
                        />
                    )}
                </View>
                <Image src={profilePicture} style={styles.profileImage} />
            </View>
        </View>
    );
}

function Highlight({ text }: { text: string }) {
    return (
        <View style={styles.highlightItem} wrap={false}>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.highlightText}>{text}</Text>
        </View>
    );
}

function LanguageBlock({
    format,
    language,
}: {
    format: ResumeFormat;
    language: CvLanguage;
}) {
    return (
        <Text>
            <Text style={styles.skill}>
                {format.languageName(language.code)}
            </Text>
            {' · '}
            {format.languageLevel(language.level)}
        </Text>
    );
}

function LocationLink({ title, url }: { title: string; url: string }) {
    return url === '' ? (
        <Text>{title}</Text>
    ) : (
        <Link href={url} style={styles.linkText}>
            {title}
        </Link>
    );
}

function Section({
    children,
    title,
    wrap = true,
}: {
    children: ReactNode;
    title?: string;
    wrap?: boolean;
}) {
    return (
        <View style={title ? styles.sectionStart : undefined} wrap={wrap}>
            {title && <SectionLabel title={title} />}
            {children}
        </View>
    );
}

function SectionLabel({ title }: { title: string }) {
    return (
        <Text
            minPresenceAhead={SECTION_LABEL_MIN_AHEAD}
            style={styles.sectionLabel}
        >
            {title}
        </Text>
    );
}
