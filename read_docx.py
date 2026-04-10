from docx import Document
import sys

def read_docx(path):
    doc = Document(path)
    for p in doc.paragraphs:
        print(p.text.encode('utf-8', 'replace').decode('utf-8'))

if __name__ == "__main__":
    if len(sys.argv) > 1:
        read_docx(sys.argv[1])
